/* Pila nivis : le programme installé chez Cloudflare. Il est seul à parler à la base de données.
   Réglages attendus (voir MISE-EN-LIGNE.md) :
   DB            la base D1 (liaison)
   MOT_DE_PASSE  le mot de passe du professeur, 12 caractères au moins (secret)
   SITES         les adresses du site autorisées, séparées par des virgules, ex. https://moncompte.github.io */

const MAX = 250000, JOUR = 86400;
const TABLES = [
  "CREATE TABLE IF NOT EXISTS eleves (code TEXT PRIMARY KEY, niveau TEXT NOT NULL, groupe TEXT NOT NULL, aide TEXT NOT NULL, cree TEXT, vu TEXT, prog TEXT, rev INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID",
  "CREATE TABLE IF NOT EXISTS reglages (cle TEXT PRIMARY KEY, valeur TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID",
  "CREATE TABLE IF NOT EXISTS essais (qui TEXT PRIMARY KEY, n INTEGER NOT NULL, fin INTEGER NOT NULL) WITHOUT ROWID"
];
class Refus extends Error { constructor(statut, raison) { super(raison); this.statut = statut; } }
const enc = new TextEncoder(), maintenant = () => Math.floor(Date.now() / 1000);
const b64 = o => btoa(String.fromCharCode(...new Uint8Array(o))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export default {
  async fetch(req, env) {
    const origine = req.headers.get("Origin"), permis = (env.SITES || "").split(",").map(s => s.trim().replace(/\/+$/, "")).filter(Boolean);
    const tetes = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Vary": "Origin" };
    if (origine && permis.includes(origine)) { tetes["Access-Control-Allow-Origin"] = origine; tetes["Access-Control-Allow-Headers"] = "Content-Type, Authorization"; tetes["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"; tetes["Access-Control-Max-Age"] = "86400"; }
    const rep = (o, s = 200) => new Response(typeof o === "string" ? o : JSON.stringify(o), { status: s, headers: tetes });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: tetes });
    if (origine && !permis.includes(origine)) return rep({ erreur: "site" }, 403);
    try {
      try { return rep(await router(req, env)); }
      catch (e) { if (!/no such table/i.test(String(e && e.message) + String(e && e.cause))) throw e; await env.DB.batch(TABLES.map(t => env.DB.prepare(t))); return rep(await router(req, env)); }
    } catch (e) { if (e instanceof Refus) return rep({ erreur: e.message }, e.statut); console.error(e); return rep({ erreur: "serveur" }, 500); }
  }
};

const corpsLus = new WeakMap();
async function corps(req) {
  if (!corpsLus.has(req)) { const t = await req.text(); if (t.length > 1500000) throw new Refus(413, "taille"); let o; try { o = JSON.parse(t); } catch { throw new Refus(400, "format"); } if (!o || typeof o !== "object") throw new Refus(400, "format"); corpsLus.set(req, o); }
  return corpsLus.get(req);
}

async function router(req, env) {
  if (!env.DB) throw new Refus(500, "base-absente");
  const u = new URL(req.url), r = req.method + " " + u.pathname;
  switch (r) {
    case "GET /sante": await env.DB.prepare("SELECT 1 FROM reglages LIMIT 1").all(); return { ok: true, pret: motValide(env) };
    case "POST /eleve/entrer": {
      const code = String((await corps(req)).code || "").toUpperCase(); await frein(env, req, "e", 40);
      const e = /^[3-5][A-Z]?-[A-Z0-9]{4,6}$/.test(code) ? await lireEleve(env, code) : null;
      if (!e) { await echec(env, req, "e", 600); throw new Refus(404, "code"); }
      return dossier(env, e, await jeton(env, "e", code, 60 * JOUR));
    }
    case "GET /eleve/dossier": return dossier(env, await eleve(req, env));
    case "POST /eleve/progression": {
      const e = await eleve(req, env), c = await corps(req); let prog = nettoyer(c.prog), fusion = false;
      /* Un autre appareil a enregistré entre-temps : on réunit les deux progressions. */
      if (c.rev !== e.rev) { prog = reunir(e.prog ? JSON.parse(e.prog) : null, prog); fusion = true; }
      const t = JSON.stringify(prog); if (t.length > MAX) throw new Refus(413, "taille");
      const x = await env.DB.prepare("UPDATE eleves SET prog = ?1, vu = ?2, rev = rev + 1 WHERE code = ?3 AND rev = ?4").bind(t, new Date().toISOString(), e.code, e.rev).run();
      if (!x.meta.changes) throw new Refus(409, "recommencer");
      return fusion ? { rev: e.rev + 1, prog } : { rev: e.rev + 1 };
    }
    case "POST /prof/entrer": {
      if (!motValide(env)) throw new Refus(500, "mot-de-passe-absent"); await frein(env, req, "p", 8);
      if (!await egaux(env, String((await corps(req)).motdepasse || ""), env.MOT_DE_PASSE)) { await echec(env, req, "p", 900); throw new Refus(401, "motdepasse"); }
      return { jeton: await jeton(env, "p", "prof", JOUR / 2) };
    }
    case "GET /prof/reglages": await prof(req, env); return reglages(env);
    case "GET /prof/eleves": {
      await prof(req, env); const l = (await env.DB.prepare("SELECT code, niveau, groupe, aide, cree, vu, rev, prog FROM eleves WHERE code > ?1 ORDER BY code LIMIT 60").bind(u.searchParams.get("apres") || "").all()).results;
      /* prog est déjà du JSON : on l'insère tel quel, sans le relire. */
      return `{"eleves":[${l.map(e => JSON.stringify({ ...e, prog: undefined }).slice(0, -1) + `,"prog":${e.prog || "null"}}`).join(",")}],"fin":${l.length < 60}}`;
    }
    case "POST /prof/modifier": { await prof(req, env); return modifier(env, await corps(req)); }
  }
  throw new Refus(404, "adresse");
}

async function modifier(env, c) {
  const ordres = [], D = s => env.DB.prepare(s), rep = {}, l = (x, n) => { if (x === undefined) return []; if (!Array.isArray(x) || x.length > n) throw new Refus(400, "format"); return x; };
  const ajouts = l(c.ajouts, 100).map(ficheEleve), fusions = l(c.fusions, 50).map(f => ({ code: String(f.code), rev: f.rev | 0, vu: date(f.vu), prog: JSON.stringify(nettoyer(f.prog)) })), retraits = l(c.retraits, 400).map(String);
  const aides = Object.entries(c.aides || {}).map(([code, aide]) => ({ code, aide: aideOk(aide) }));
  /* Réglages d'abord, et seulement si personne d'autre ne les a changés. */
  if (c.reglages) {
    const v = JSON.stringify(c.reglages); if (v.length > 1400000) throw new Refus(413, "taille");
    const x = await D("INSERT INTO reglages (cle, valeur, rev) SELECT 'site', ?1, 1 WHERE ?2 = 0 OR EXISTS (SELECT 1 FROM reglages WHERE cle = 'site') ON CONFLICT (cle) DO UPDATE SET valeur = excluded.valeur, rev = reglages.rev + 1 WHERE reglages.rev = ?2").bind(v, c.revReglages | 0).run();
    if (!x.meta.changes) throw new Refus(409, "reglages"); rep.revReglages = (c.revReglages | 0) + 1;
  }
  if (ajouts.length) ordres.push(["ajoutes", D("INSERT INTO eleves (code, niveau, groupe, aide, cree, vu, prog) SELECT value->>'code', value->>'niveau', value->>'groupe', value->>'aide', value->>'cree', value->>'vu', value->>'prog' FROM json_each(?1) WHERE true ON CONFLICT (code) DO NOTHING").bind(JSON.stringify(ajouts))]);
  if (fusions.length) ordres.push(["reunis", D("UPDATE eleves SET prog = f.value->>'prog', vu = max(coalesce(vu, ''), coalesce(f.value->>'vu', '')), rev = eleves.rev + 1 FROM json_each(?1) AS f WHERE eleves.code = f.value->>'code' AND eleves.rev = f.value->>'rev'").bind(JSON.stringify(fusions))]);
  if (aides.length) ordres.push(["aides", D("UPDATE eleves SET aide = a.value->>'aide' FROM json_each(?1) AS a WHERE eleves.code = a.value->>'code'").bind(JSON.stringify(aides))]);
  if (retraits.length) ordres.push(["retires", D("DELETE FROM eleves WHERE code IN (SELECT value FROM json_each(?1))").bind(JSON.stringify(retraits))]);
  if (ordres.length) (await env.DB.batch(ordres.map(o => o[1]))).forEach((x, i) => rep[ordres[i][0]] = x.meta.changes);
  return rep;
}

/* ---- Lectures ---- */
const lireEleve = (env, code) => env.DB.prepare("SELECT code, niveau, groupe, aide, vu, prog, rev FROM eleves WHERE code = ?1").bind(code).first();
async function reglages(env) { const r = await env.DB.prepare("SELECT valeur, rev FROM reglages WHERE cle = 'site'").first(); return r ? { ...JSON.parse(r.valeur), rev: r.rev } : { travaux: [], visib: {}, perso: {}, rev: 0 }; }
/* Un élève reçoit son dossier et rien d'autre : ni les autres codes, ni les contenus non publiés. */
async function dossier(env, e, jet) {
  const r = await reglages(env), p = (r.perso || {})[e.niveau], v = r.visib || {};
  const travaux = (r.travaux || []).filter(t => t.groupe === e.groupe && (!t.codes || t.codes.includes(e.code))).map(t => ({ ...t, codes: null }));
  const perso = p ? { [e.niveau]: { ...p, activites: Object.fromEntries(Object.entries(p.activites || {}).filter(([id, a]) => id in v ? v[id] : !a.aValider)) } } : {};
  return { jeton: jet, eleve: { code: e.code, niveau: e.niveau, groupe: e.groupe, aide: e.aide, vu: e.vu, prog: e.prog ? JSON.parse(e.prog) : null }, rev: e.rev, travaux, visib: v, perso };
}

/* ---- Identité ---- */
const motValide = env => typeof env.MOT_DE_PASSE === "string" && env.MOT_DE_PASSE.length >= 12;
let cleMemo = null;
async function cle(env) {
  /* Changer le mot de passe change la clé : toutes les sessions ouvertes sont alors fermées, sauf à se reconnecter. */
  if (cleMemo && cleMemo.mdp === env.MOT_DE_PASSE) return cleMemo.cle;
  let s = await env.DB.prepare("SELECT valeur FROM reglages WHERE cle = 'sel'").first();
  if (!s) { await env.DB.prepare("INSERT INTO reglages (cle, valeur) VALUES ('sel', ?1) ON CONFLICT (cle) DO NOTHING").bind(b64(crypto.getRandomValues(new Uint8Array(32)))).run(); s = await env.DB.prepare("SELECT valeur FROM reglages WHERE cle = 'sel'").first(); }
  const k = await crypto.subtle.importKey("raw", enc.encode(s.valeur + "|" + (env.MOT_DE_PASSE || "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  cleMemo = { mdp: env.MOT_DE_PASSE, cle: k }; return k;
}
const signer = async (env, t) => b64(await crypto.subtle.sign("HMAC", await cle(env), enc.encode(t)));
async function egaux(env, a, b) { const [x, y] = await Promise.all([signer(env, "=" + a), signer(env, "=" + b)]); let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i); return d === 0; }
async function jeton(env, role, qui, duree) { const t = `${role}.${qui}.${maintenant() + duree}`; return t + "." + await signer(env, t); }
async function verifier(req, env, role) {
  const t = (req.headers.get("Authorization") || "").replace(/^Bearer /, ""), m = /^([ep])\.([A-Z0-9a-z-]+)\.(\d+)\.([\w-]{43})$/.exec(t);
  if (!m || m[1] !== role || +m[3] < maintenant() || !await egaux(env, m[4], await signer(env, `${m[1]}.${m[2]}.${m[3]}`))) throw new Refus(401, "session"); return m[2];
}
async function eleve(req, env) { const e = await lireEleve(env, await verifier(req, env, "e")); if (!e) throw new Refus(401, "session"); return e; }
const prof = (req, env) => verifier(req, env, "p");

/* ---- Frein aux essais répétés ---- L'adresse réseau n'est jamais enregistrée en clair, et elle est effacée au bout d'un jour. */
const empreinte = async (env, req, quoi) => quoi + (await signer(env, "ip" + (req.headers.get("CF-Connecting-IP") || "?"))).slice(0, 20);
async function frein(env, req, quoi, max) { const k = await empreinte(env, req, quoi), r = (await env.DB.prepare("SELECT qui, n, fin FROM essais WHERE qui IN (?1, ?2)").bind(k, "j" + k).all()).results, t = maintenant(); if (r.some(x => x.fin > t && x.n >= (x.qui === k ? max : max * 8))) throw new Refus(429, "attendre"); }
async function echec(env, req, quoi, fenetre) {
  const k = await empreinte(env, req, quoi), t = maintenant(), s = "INSERT INTO essais (qui, n, fin) VALUES (?1, 1, ?2) ON CONFLICT (qui) DO UPDATE SET n = CASE WHEN essais.fin > ?3 THEN essais.n + 1 ELSE 1 END, fin = CASE WHEN essais.fin > ?3 THEN essais.fin ELSE ?2 END";
  await env.DB.batch([env.DB.prepare("DELETE FROM essais WHERE fin < ?1").bind(t), env.DB.prepare(s).bind(k, t + fenetre, t), env.DB.prepare(s).bind("j" + k, t + JOUR, t)]);
}

/* ---- Contrôle de ce qui entre ---- */
const date = v => typeof v === "string" && /^\d{4}-\d\d-\d\d([T ][\d:.]+Z?)?$/.test(v) ? v : null, jourOk = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v);
const aideOk = a => { if (!["pouce", "standard", "defi"].includes(a)) throw new Refus(400, "aide"); return a; };
function ficheEleve(e) {
  const code = String(e.code || ""), groupe = String(e.groupe || "").trim();
  if (!/^[3-5][A-Z]?-[A-Z0-9]{4,6}$/.test(code) || !["5e", "4e", "3e"].includes(e.niveau) || !groupe || groupe.length > 30) throw new Refus(400, "eleve");
  return { code, niveau: e.niveau, groupe, aide: aideOk(e.aide), cree: date(e.cree), vu: date(e.vu), prog: e.prog ? JSON.stringify(nettoyer(e.prog)) : null };
}
const entier = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
export function nettoyer(p) {
  if (!p || typeof p !== "object") throw new Refus(400, "format");
  const r = { faits: {}, pts: {}, trad: {}, vocab: {}, jours: [] };
  const chaque = (o, max, f) => { if (!o || typeof o !== "object") return; let n = 0; for (const k of Object.keys(o)) { if (++n > max) break; if (k.length <= 80 && /^[\p{L}\p{N}][\p{L}\p{N}:#/._-]*$/u.test(k)) { const v = f(o[k]); if (v) Object.defineProperty(r_, k, { value: v, enumerable: true, writable: true, configurable: true }); } } }; let r_;
  r_ = r.faits; chaque(p.faits, 1500, v => v && entier(v.b, 1000) && entier(v.t, 1000) && v.t && entier(v.n, 1e6) ? { b: v.b, t: v.t, n: v.n, d: jourOk(v.d) ? v.d : "2026-09-01" } : null);
  r_ = r.pts; chaque(p.pts, 200, v => Array.isArray(v) && entier(v[0], 1e6) && entier(v[1], 1e6) && v[0] <= v[1] ? [v[0], v[1]] : null);
  r_ = r.trad; chaque(p.trad, 1000, v => v && typeof v.t === "string" ? { t: v.t.slice(0, 2000), ...(["ok", "presque", "revoir"].includes(v.a) ? { a: v.a } : {}), ...(jourOk(v.d) ? { d: v.d } : {}) } : null);
  r_ = r.vocab; chaque(p.vocab, 3000, v => v && entier(v.b, 6) && jourOk(v.r) ? { b: v.b, r: v.r } : null);
  r.jours = Array.isArray(p.jours) ? p.jours.filter(jourOk).slice(-200) : [];
  return r;
}
/* Même règle que PILA.reunir dans js/moteur.js ; tests/serveur.mjs vérifie qu'elles restent identiques. */
export function reunir(a, b) {
  const vide = () => ({ faits: {}, pts: {}, trad: {}, vocab: {}, jours: [] }); a = { ...vide(), ...structuredClone(a || {}) }; b = { ...vide(), ...structuredClone(b || {}) };
  for (const [k, f] of Object.entries(b.faits)) { const g = a.faits[k]; a.faits[k] = !g ? f : { ...(f.b / f.t > g.b / g.t ? f : g), n: Math.max(f.n, g.n), d: f.d > g.d ? f.d : g.d }; }
  for (const [k, v] of Object.entries(b.pts)) if (!a.pts[k] || v[1] > a.pts[k][1]) a.pts[k] = v;
  a.trad = { ...b.trad, ...a.trad }; for (const [k, v] of Object.entries(b.vocab)) if (!a.vocab[k] || v.b > a.vocab[k].b) a.vocab[k] = v;
  a.jours = [...new Set([...a.jours, ...b.jours])].sort(); return a;
}
