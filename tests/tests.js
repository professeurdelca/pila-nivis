/* node tests/tests.js : vérifie les règles et TOUS les contenus. */
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const r = path.join(__dirname, "..");
require(path.join(r, "js/moteur.js")); const P = globalThis.PILA;
for (const f of fs.readdirSync(path.join(r, "contenus"))) if (f.endsWith(".js")) vm.runInThisContext(fs.readFileSync(path.join(r, "contenus", f), "utf8"), f);
let pb = [], n = 0; const ko = m => pb.push(m);
for (const nv of P.NIVEAUX) {
  P.oublier(); const N = P.niveau(nv); const places = N.sequences.flatMap(q => q.seances.flatMap(s => s.activites));
  places.forEach(id => N.acts[id] || ko(`${nv} : activité absente ${id}`));
  Object.keys(N.acts).forEach(id => places.includes(id) || ko(`${nv} : ${id} n'est dans aucune séance`));
  if (new Set(places).size !== places.length) ko(nv + " : activité placée deux fois");
  const codeOk = (c, ou) => c && P.expliquer(c).split(", ").some(x => /^[a-z+.0-9]+$/.test(x) && !/[éè]/.test(x) && x.length < 4) && ko(`${ou} : code étrange ${c}`);
  N.themes.forEach(t => t.mots.forEach(m => N.lex[m] || ko(`${nv} thème ${t.titre} : ${m}`)));
  for (const a of Object.values(N.acts)) { n++;
    const q = (l, ou) => l.forEach(x => { if (x.reponse !== 0 && !x.choix[x.reponse]) ko(ou + " réponse"); if (new Set(x.choix).size !== x.choix.length) ko(`${ou} : choix en double « ${x.question} »`); if (!x.explication) ko(ou + " : explication absente"); });
    if (a.type === "boule") { let av = []; a.etapes.forEach((e, i) => { const m = P.lireEtape(e.w); m.forEach(w => { N.lex[w.lex] || ko(`${a.id} : lexique ${w.lex}`); codeOk(w.code, a.id); w.pieges.some(x => x.toLowerCase() === w.forme.toLowerCase()) && ko(`${a.id} piège = réponse ${w.forme}`); });
      e.p.forEach(k => N.pts[k] && N.tips[k] || ko(`${a.id} : point ${k}`)); if (e.x.length !== 2 || e.x.includes(e.fr)) ko(a.id + " pièges de traduction"); if (m.length <= av.length) ko(a.id + " ne grossit pas"); av = m; }); }
    if (a.type === "texte") a.phrases.forEach(f => P.lirePhrase(f[0]).forEach(t => { if (!t.mot) { /[A-Za-z]/.test(t.texte) && ko(`${a.id} mot non annoté ${t.texte}`); } else { N.lex[t.lex] || ko(`${a.id} lexique ${t.lex}`); codeOk(t.code, a.id); } }));
    if (a.type === "quiz") q(a.questions, a.id);
    if (a.type === "trous") a.textes.forEach(t => P.lireTrous(t.texte).some(x => x.reponses) || ko(a.id));
    if (a.type === "grammaire") { q(a.quiz, a.id); if (!P.eclair(a).length) ko(a.id + " éclair");
      a.tableaux.forEach(t => { const ref = a.rappel.tables.find(x => x.titre === t.titre); t.lignes.forEach((l, i) => { if (l.length !== t.colonnes.length) ko(a.id + " colonnes"); if (ref && ref.colonnes.length === t.colonnes.length) l.forEach((v, j) => { if (v.replace("|", "") !== ref.lignes[i][j] && j && v.includes("|") && v[0] !== "|") ko(`${a.id} : ${v} ≠ ${ref.lignes[i][j]}`); }); }); }); }
  } }
// Règles
assert.equal(P.expliquer("3p.ps"), "3e personne du pluriel, passif, présent");
assert.deepEqual(P.lirePhrase("« Ludi{ludus|np|S} !")[1].forme, "Ludi");
const L = P.lireEtape("Troiam|COD|troia|as")[0]; P.oublier(); assert(P.pieges(L, P.niveau("4e").lex.troia).every(x => x !== "Troiam" && x[0] === "T"));
const p = P.progVide(); P.noterMot(p, "deus", true, "2026-12-30"); assert.equal(p.vocab.deus.r, "2026-12-31"); P.noterMot(p, "deus", true, "2026-12-31"); assert.equal(p.vocab.deus.r, "2027-01-02"); P.noterMot(p, "deus", false, "2027-01-02"); assert.equal(p.vocab.deus.b, 1);
const e = { code: "4B-AAAA", groupe: "4e B" }, N4 = P.niveau("4e");
assert.equal(P.prochaine(N4, {}, P.progVide(), [], e).act.id, "4e-tx1");
const tr = [{ act: "4e-ch3", groupe: "4e B", cree: "2026-12-01" }]; let q = P.progVide(); assert.equal(P.prochaine(N4, {}, q, tr, e).act.id, "4e-ch3"); P.noterFait(q, "4e-ch3", 4, 4, "2026-12-02"); assert(P.travailFait(tr[0], N4, q));
assert(!P.visibles(N4, {}).some(a => a.aValider)); assert(P.visibles(N4, { "4e-ch-lupa": true }).some(a => a.id === "4e-ch-lupa"));
assert(/^4B-.{6}$/.test(P.nouveauCode("4e", "4e B", new Set()))); assert(/^3-/.test(P.nouveauCode("3e", "3e", new Set()))); assert.equal(P.lireCode("4b7kq3"), "4B-7KQ3"); assert.equal(P.lireCode("37kq3"), "3-7KQ3"); assert.equal(P.lireCode("4b 7kq3nw"), "4B-7KQ3NW"); assert.equal(P.lireCode("37kq3nw"), "3-7KQ3NW");
const w = N4.acts["4e-ch1"].etapes[0].w; assert.deepEqual(P.lireEtape(P.ecrireEtape(P.lireEtape(w))), P.lireEtape(w));
const ph = N4.acts["4e-tx6"].phrases[3][0]; assert.equal(P.ecrirePhrase(P.lirePhrase(ph)), ph);
{ const a = P.progVide(), b = P.progVide(); P.noterFait(a, "x", 2, 4, "2026-12-01"); P.noterFait(b, "x", 3, 4, "2026-11-01"); b.pts.nom = [1, 3]; a.pts.nom = [4, 9]; const u = P.reunir(a, b); assert.equal(u.faits.x.b, 3); assert.equal(u.faits.x.d, "2026-12-01"); assert.deepEqual(u.pts.nom, [4, 9]); assert.deepEqual(P.reunir(u, b), u); }
console.log(n + " activités vérifiées"); if (pb.length) { console.log(pb.join("\n")); process.exit(1); } console.log("Tout est bon.");
