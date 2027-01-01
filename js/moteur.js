/* Pila nivis : règles du jeu, sans affichage. Testé par tests/tests.js. */
(function () {
  const P = globalThis.PILA = globalThis.PILA || {};
  P.socle = P.socle || {}; P.suite = P.suite || {}; P.parcours = P.parcours || {};
  P.NIVEAUX = ["5e", "4e", "3e"];
  P.AIDES = { pouce: "Coup de pouce", standard: "Standard", defi: "Défi" };

  P.ROLES = {
    S: { nom: "Sujet", coul: "#1f5fa8", signe: "●", q: "Qui fait l'action ?", indice: "nominatif" },
    V: { nom: "Verbe", coul: "#a8321f", signe: "▲", q: "Quelle est l'action ?", indice: "terminaison -t, -nt…" },
    COD: { nom: "COD", coul: "#1e7046", signe: "■", q: "Qui ou quoi subit l'action ?", indice: "accusatif" },
    COI: { nom: "COI", coul: "#6f3fa8", signe: "◆", q: "À qui ?", indice: "datif" },
    CDN: { nom: "Compl. du nom", coul: "#9a4f00", signe: "▶", q: "De qui ? De quoi ?", indice: "génitif" },
    EP: { nom: "Épithète", coul: "#0c6f70", signe: "◇", q: "Quel adjectif accompagne un nom ?", indice: "même cas que le nom" },
    ATT: { nom: "Attribut", coul: "#93386a", signe: "○", q: "Que dit-on du sujet avec être ?", indice: "nominatif" },
    AP: { nom: "Apposition", coul: "#546318", signe: "□", q: "Quel nom en précise un autre ?", indice: "même cas que le nom précisé" },
    AG: { nom: "Compl. d'agent", coul: "#a3215b", signe: "◈", q: "Par qui l'action est-elle faite ?", indice: "a, ab + ablatif" },
    L: { nom: "Lieu", coul: "#74451f", signe: "▼", q: "Où ? Vers où ? D'où ?", indice: "in, ad, ex…" },
    O: { nom: "Origine", coul: "#3a5a78", signe: "◀", q: "Né de qui ?", indice: "ex + ablatif" },
    CC: { nom: "Autre complément", coul: "#565656", signe: "△", q: "Comment ? Avec quoi ? Quand ?", indice: "souvent ablatif" }
  };
  const roleOk = r => Object.prototype.hasOwnProperty.call(P.ROLES, r) ? r : "-";

  P.nomBas = r => /^CO/.test(r) ? P.ROLES[r].nom : P.ROLES[r].nom.toLowerCase();

  /* « forme|fonction|clé du lexique|code|pièges » séparés par « ; » */
  P.lireEtape = w => w.split(";").map(m => { const [f = "", r = "-", l = "", c = "", a = ""] = m.split("|"); return { forme: f, role: roleOk(r), lex: l, code: c, pieges: a ? a.split(",") : [] }; });
  P.ecrireEtape = mots => mots.map(m => [m.forme, m.role, m.lex, m.code, (m.pieges || []).join(",")].join("|").replace(/\|+$/, m.role === "-" ? "|" : "")).join(";");
  /* « forme{clé|code|fonction}ponctuation » séparés par des espaces */
  P.lirePhrase = s => s.split(/\s+/).filter(Boolean).map(t => {
    const m = /^([^{]*?)([\wÀ-ÿœæ'-]+)\{([^}]*)\}(.*)$/.exec(t);
    if (!m) return { mot: false, texte: t };
    const [l = "", c = "", r = "-"] = m[3].split("|");
    return { mot: true, avant: m[1], forme: m[2], lex: l, code: c, role: roleOk(r), apres: m[4] };
  });
  P.ecrirePhrase = tk => tk.map(t => t.mot ? `${t.avant || ""}${t.forme}{${t.lex}|${t.code}|${t.role}}${t.apres || ""}` : t.texte).join(" ");
  P.phraseNue = s => P.lirePhrase(s).map(t => t.mot ? t.avant + t.forme + t.apres : t.texte).join(" ");

  const CAS = { n: "nominatif", v: "vocatif", a: "accusatif", g: "génitif", d: "datif", b: "ablatif" };
  const AUTRES = { pf: "parfait", impf: "imparfait", pqp: "plus-que-parfait", fut: "futur", sj: "subjonctif", ps: "passif", imp: "impératif", inf: "infinitif", ptc: "participe", sup: "superlatif", comp: "comparatif", adv: "mot invariable", conj: "conjonction", sub: "de subordination", pron: "pronom", rel: "relatif", adjv: "adjectif verbal", "prep+acc": "préposition + accusatif", "prep+abl": "préposition + ablatif", aux: "auxiliaire", loc: "locatif", interj: "interjection" };
  const TEMPS = ["pf", "impf", "pqp", "fut", "imp", "inf", "ptc", "adjv"];
  P.CODES = [];
  for (const c of "nvagdb") for (const n of "sp") P.CODES.push(c + n);
  for (const n of "sp") for (const p of "123") P.CODES.push(p + n);
  P.CODES.push("1s.impf", "3s.impf", "3p.impf", "3s.pf", "3p.pf", "3s.ps", "3p.ps", "2s.imp", "2p.imp", "inf", "prep+acc", "prep+abl", "adv", "conj");
  P.expliquer = code => {
    if (!code) return "";
    const ts = code.split("."); let pers = false;
    const r = ts.map(t => {
      let m = /^([nvagdb])([sp])$/.exec(t); if (m) return CAS[m[1]] + (m[2] === "s" ? " singulier" : " pluriel");
      m = /^([123])([sp])$/.exec(t); if (m) { pers = true; return (m[1] === "1" ? "1re" : m[1] + "e") + " personne du " + (m[2] === "s" ? "singulier" : "pluriel"); }
      return AUTRES[t] || t;
    });
    if (pers && !ts.some(t => TEMPS.includes(t))) r.push("présent");
    return r.join(", ");
  };

  const FINALES = { a: "a am ae ae a ae as arum is is", us: "us um i o o i os orum is is", um: "um um i o o a a orum is is", er: "- um i o o i os orum is is" };
  P.decliner = e => !e || !e.d || e.st === undefined ? [] : FINALES[e.d].split(" ").map(f => f === "-" ? (e.nom || e.st) : e.st + f);
  P.melanger = (a, alea = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const memeCasse = (mod, s) => mod[0] !== mod[0].toLowerCase() ? s[0].toUpperCase() + s.slice(1) : s[0].toLowerCase() + s.slice(1);
  P.pieges = (mot, e) => {
    const vu = new Set([mot.forme.toLowerCase()]);
    return (mot.pieges.length ? mot.pieges : P.decliner(e)).map(f => memeCasse(mot.forme, f)).filter(f => !vu.has(f.toLowerCase()) && vu.add(f.toLowerCase()));
  };
  P.couper = (f, e) => { const st = e && e.st; return st && f.length > st.length && f.toLowerCase().startsWith(st.toLowerCase()) ? [f.slice(0, st.length), f.slice(st.length)] : null; };
  P.sens = e => e ? e.fr.split(/[;,(]/)[0].trim() : "";
  P.normal = s => String(s).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[’]/g, "'").replace(/[.,;:!?«»…"()]/g, " ").replace(/\s+/g, " ").trim();
  P.pareil = (a, b) => P.normal(a) === P.normal(b);
  P.lireTrous = t => { const r = []; let de = 0, id = 0; for (const m of t.matchAll(/\[([^\]]+)\]/g)) { if (m.index > de) r.push({ texte: t.slice(de, m.index) }); r.push({ trou: id++, reponses: m[1].split("|") }); de = m.index + m[0].length; } if (de < t.length) r.push({ texte: t.slice(de) }); return r; };
  P.lireCase = v => { const i = v.indexOf("|"); return i < 0 ? null : { radical: v.slice(0, i), fin: v.slice(i + 1), forme: v.slice(0, i) + v.slice(i + 1) }; };
  P.casesDe = f => f.tableaux.flatMap((t, a) => t.lignes.flatMap((l, b) => l.flatMap((v, c) => { const x = P.lireCase(v); return x ? [{ ...x, t: a, l: b, c, cle: a + "-" + b + "-" + c, nomTable: t.titre, nomLigne: l[0], nomCol: t.colonnes[c] }] : []; })));

  /* « Éclair » : questions fabriquées à partir des tableaux d'une fiche. */
  P.eclair = (fiche, n = 10, alea = Math.random) => {
    const cs = P.casesDe(fiche).filter(c => c.nomCol !== "Terminaison");
    return P.melanger(cs, alea).slice(0, n).map(c => {
      const autres = [...new Set(cs.filter(x => x.t === c.t && P.normal(x.forme) !== P.normal(c.forme)).map(x => x.forme))];
      const col = c.nomCol && !/^(Latin)$/.test(c.nomCol) ? ", " + (/^(Singulier|Pluriel|Présent|Imparfait|Ablatif)$/.test(c.nomCol) ? c.nomCol.toLowerCase() : c.nomCol) : "";
      return { etape: c.nomTable, question: `${c.nomLigne.split(" (")[0]}${col} : quelle forme ?`, choix: [c.forme, ...P.melanger(autres, alea).slice(0, 3)], reponse: 0, explication: `La forme attendue est ${c.forme}.` };
    }).filter(q => q.choix.length > 1);
  };

  /* ------- Assemblage des contenus ------- */
  const memo = {};
  P.oublier = () => { for (const k in memo) delete memo[k]; };
  P.niveau = (n, perso) => {
    if (memo[n]) return memo[n];
    const b = P.socle[n], s = P.suite[n] || {}, p = (perso && perso[n]) || {};
    const acts = [];
    b.chains.forEach((c, i) => acts.push({ id: `${n}-ch${i + 1}`, type: "boule", titre: c.t, sous: c.s, etapes: c.st }));
    b.texts.forEach((t, i) => acts.push({ id: `${n}-tx${i + 1}`, type: "texte", titre: t.titre, source: t.source, phrases: t.s, qt: t.qt, questions: t.q || [] }));
    (b.grammaire || []).forEach(g => acts.push({ ...g, id: `${n}-gr-${g.id}`, type: "grammaire" }));
    (b.revisions || []).forEach(r => {
      const id = `${n}-rev-${r.id}`, t = r.titre.split(" : ")[0];
      acts.push({ id: id + "-quiz", type: "quiz", titre: t, questions: r.quiz }, { id: id + "-trous", type: "trous", titre: t, textes: r.trous }, { id: id + "-cartes", type: "cartes", titre: t, cartes: r.flashcards.map(c => [c.recto, c.verso]) });
      if (r.ordre) acts.push({ id: id + "-ordre", type: "ordre", titre: t, evenements: r.ordre });
    });
    (s.activites || []).forEach(a => acts.push(a));
    const parId = {}; acts.forEach(a => parId[a.id] = a);
    Object.values(p.activites || {}).forEach(a => { parId[a.id] = { ...a, perso: true, modifie: !!parId[a.id] }; });
    const sequences = [...P.parcours[n], ...(p.sequences || [])].map(q => ({ ...q, seances: [...q.seances, ...(p.seances || []).filter(x => x.sequence === q.id)].map(x => ({ ...x, activites: [...x.activites, ...Object.values(parId).filter(a => a.perso && a.seance === x.id && !x.activites.includes(a.id)).map(a => a.id)] })) }));
    const roles = [...b.roles]; for (const a of Object.values(parId)) if (a.type === "boule") a.etapes.forEach(e => P.lireEtape(e.w).forEach(m => m.role !== "-" && !roles.includes(m.role) && roles.push(m.role)));
    return memo[n] = { id: n, titre: b.titre, roles, pts: { ...b.pts, ...s.pts }, tips: { ...b.tips, ...s.tips }, lex: { ...b.lex, ...s.lex, ...p.lex }, themes: [...(b.lexThemes || []), ...(s.lexThemes || []), ...(p.lex && Object.keys(p.lex).length ? [{ titre: "Mots ajoutés", mots: Object.keys(p.lex) }] : [])], acts: parId, sequences };
  };
  /* Publié ? Le réglage du professeur l'emporte ; sinon les contenus « à valider » restent cachés. */
  P.publie = (act, visib) => visib && act.id in visib ? visib[act.id] : !act.aValider;
  P.visibles = (niv, visib) => niv.sequences.flatMap(q => q.seances.flatMap(s => s.activites.map(id => niv.acts[id]).filter(a => a && P.publie(a, visib)).map(a => ({ ...a, sq: q, sc: s }))));

  /* ------- Progrès ------- */
  P.progVide = () => ({ faits: {}, pts: {}, trad: {}, vocab: {}, jours: [] });
  P.jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  P.jourPlus = (j, n) => { const [a, m, d] = j.split("-").map(Number); return P.jour(new Date(a, m - 1, d + n, 12)); };
  P.noterPoints = (p, cles, ok) => cles.forEach(k => { const v = p.pts[k] || [0, 0]; p.pts[k] = [v[0] + (ok ? 1 : 0), v[1] + 1]; });
  P.noterFait = (p, id, score, total, jour = P.jour()) => {
    const f = p.faits[id] || { b: 0, t: total, n: 0 };
    if (f.t !== total) { f.b = Math.min(f.b, total); f.t = total; }
    f.b = Math.max(f.b, score); f.n++; f.d = jour; p.faits[id] = f; return f;
  };
  P.noterJour = (p, j = P.jour()) => { if (p.jours[p.jours.length - 1] !== j) p.jours.push(j); if (p.jours.length > 200) p.jours = p.jours.slice(-200); };
  /* Terminé : toute la chaîne, ou 70 % de réussite pour un exercice noté. */
  P.termine = (act, p) => { const f = p.faits[act.id]; if (!f) return false; return act.type === "boule" || act.type === "texte" || act.type === "cartes" ? f.b >= f.t : f.b / f.t >= .7; };
  P.part = (act, p) => { const f = p.faits[act.id]; return f && f.t ? Math.min(1, f.b / f.t) : 0; };
  P.etoiles = n => n >= 8 ? 3 : n >= 4 ? 2 : n >= 1 ? 1 : 0;
  P.fragiles = (p, cles, mini = 3, seuil = .5) => cles.filter(k => { const [r, e] = p.pts[k] || [0, 0]; return e >= mini && r / e < seuil; });
  P.inactif = (vu, jours = 14, now = Date.now()) => !vu || now - new Date(vu).getTime() >= jours * 864e5;

  /* Vocabulaire espacé : boîtes 1 à 6, une carte revient après 1, 2, 4, 8, 16 puis 32 jours. */
  P.DELAIS = [0, 1, 2, 4, 8, 16, 32];
  P.noterMot = (p, k, ok, j = P.jour()) => { const v = p.vocab[k] || { b: 0 }; v.b = ok ? Math.min(6, v.b + 1) : 1; v.r = ok ? P.jourPlus(j, P.DELAIS[v.b]) : j; p.vocab[k] = v; };
  P.motsVus = (niv, visib) => { const v = new Set(); P.visibles(niv, visib).forEach(a => { if (a.type === "boule") a.etapes.forEach(e => P.lireEtape(e.w).forEach(m => m.lex && v.add(m.lex))); if (a.type === "texte") a.phrases.forEach(f => P.lirePhrase(f[0]).forEach(t => t.mot && v.add(t.lex))); }); return [...v].filter(k => niv.lex[k]); };
  P.motsDuJour = (niv, visib, p, max = 10, j = P.jour()) => {
    const tous = P.motsVus(niv, visib), dus = tous.filter(k => p.vocab[k] && p.vocab[k].r <= j).sort((a, b) => p.vocab[a].r < p.vocab[b].r ? -1 : 1);
    const neufs = tous.filter(k => !p.vocab[k]);
    return { dus: dus.length, neufs: neufs.length, serie: [...dus, ...neufs].slice(0, max), sus: tous.filter(k => p.vocab[k] && p.vocab[k].b >= 4).length, total: tous.length };
  };

  /* Que faire maintenant ? 1. le travail donné, 2. le vocabulaire à revoir, 3. la suite du parcours. */
  P.prochaine = (niv, visib, p, travaux, code, j = P.jour()) => {
    const tous = P.visibles(niv, visib), rang = q => niv.sequences.indexOf(q.sq);
    /* La séquence la plus récente d'abord : c'est celle de la classe. */
    const vis = [...tous].sort((a, b) => rang(b) - rang(a));
    const donne = P.travauxDe(travaux, code).filter(t => !P.travailFait(t, niv, p)).sort((a, b) => (a.date || "9") < (b.date || "9") ? -1 : 1);
    for (const t of donne) { if (t.act === "vocab") return { raison: "travail", travail: t, act: { id: "vocab", type: "vocab", titre: "Vocabulaire du jour" } }; const a = vis.find(x => x.id === t.act); if (a) return { raison: "travail", travail: t, act: a }; }
    const m = P.motsDuJour(niv, visib, p, 10, j);
    if (m.dus >= 5) return { raison: "vocab", act: { id: "vocab", type: "vocab", titre: "Vocabulaire du jour" }, nb: m.dus };
    const encours = vis.find(a => p.faits[a.id] && !P.termine(a, p)); if (encours && p.faits[encours.id].d >= P.jourPlus(j, -7)) return { raison: "reprendre", act: encours };
    const s = vis.find(a => !P.termine(a, p)); if (s) return { raison: "suite", act: s };
    return { raison: "fini", act: { id: "vocab", type: "vocab", titre: "Vocabulaire du jour" } };
  };
  P.travauxDe = (tr, eleve) => (tr || []).filter(t => t.groupe === eleve.groupe && (!t.codes || t.codes.includes(eleve.code)));
  P.travailFait = (t, niv, p) => { if (t.act === "vocab") return p.jours.some(j => j >= t.cree) && !!p.faits.vocab && p.faits.vocab.d >= t.cree; const a = niv.acts[t.act], f = p.faits[t.act]; return !!a && !!f && f.d >= t.cree && P.termine(a, p); };

  /* Réunit deux progressions du même élève : le meilleur score, le plus d'essais, rien n'est perdu. */
  P.reunir = (a, b) => {
    a = { ...P.progVide(), ...structuredClone(a || {}) }; b = { ...P.progVide(), ...structuredClone(b || {}) };
    for (const [k, f] of Object.entries(b.faits)) { const g = a.faits[k]; a.faits[k] = !g ? f : { ...(f.b / f.t > g.b / g.t ? f : g), n: Math.max(f.n, g.n), d: f.d > g.d ? f.d : g.d }; }
    for (const [k, v] of Object.entries(b.pts)) if (!a.pts[k] || v[1] > a.pts[k][1]) a.pts[k] = v;
    a.trad = { ...b.trad, ...a.trad }; for (const [k, v] of Object.entries(b.vocab)) if (!a.vocab[k] || v.b > a.vocab[k].b) a.vocab[k] = v;
    a.jours = [...new Set([...a.jours, ...b.jours])].sort(); return a;
  };

  /* Codes anonymes : pas de 0/O, 1/I/L, 2/Z, 5/S, 8/B. */
  P.ALPHA = "ACDEFGHJKMNPQRTUVWXY34679";
  P.nouveauCode = (niveau, groupe, pris, long = 6) => { const l = /([A-Za-z])\s*$/.exec(groupe.replace(/^\s*\d+\s*e/i, "")); for (; ;) { const o = crypto.getRandomValues(new Uint8Array(long)); const c = niveau[0] + (l ? l[1].toUpperCase() : "") + "-" + [...o].map(b => P.ALPHA[b % P.ALPHA.length]).join(""); if (!pris.has(c)) return c; } };
  P.lireCode = s => { s = s.toUpperCase().replace(/[^A-Z0-9-]/g, ""); if (s.includes("-") || s.length < 5) return s; const n = s.length > 6 ? 6 : 4; return s.slice(0, -n) + "-" + s.slice(-n); };

  /* Reconnaissance automatique des mots pour l'éditeur : on réutilise tout ce qui est déjà annoté. */
  P.indexFormes = niv => { const ix = {}; const add = (f, o) => { const k = f.toLowerCase(); (ix[k] = ix[k] || []).push(o); };
    Object.values(niv.acts).forEach(a => { if (a.type === "boule") a.etapes.forEach(e => P.lireEtape(e.w).forEach(m => add(m.forme, m))); if (a.type === "texte") a.phrases.forEach(f => P.lirePhrase(f[0]).forEach(t => t.mot && add(t.forme, { forme: t.forme, role: t.role, lex: t.lex, code: t.code, pieges: [] }))); });
    const cas = ["ns", "as", "gs", "ds", "bs", "np", "ap", "gp", "dp", "bp"];
    Object.entries(niv.lex).forEach(([k, e]) => { P.decliner(e).forEach((f, i) => { if (!ix[f.toLowerCase()]) add(f, { forme: f, role: { n: "S", a: "COD", g: "CDN", d: "COI", b: "CC" }[cas[i][0]], lex: k, code: cas[i], pieges: [] }); }); const t = e.e.split(/[ ,(]/)[0].toLowerCase(); if (t && !ix[t]) add(t, { forme: t, role: "-", lex: k, code: "", pieges: [] }); });
    return ix; };
  P.reconnaitre = (forme, ix) => { const l = ix[forme.toLowerCase()]; if (!l) return { forme, role: "-", lex: "", code: "", pieges: [], inconnu: true }; const n = {}; let best = l[0], bn = 0; l.forEach(o => { const k = o.role + o.lex + o.code; n[k] = (n[k] || 0) + 1; if (n[k] > bn) { bn = n[k]; best = o; } }); return { ...best, pieges: [...best.pieges], forme }; };

  if (typeof module !== "undefined") module.exports = P;
})();
