/* Version en ligne de PILA.stock : ne sert que si PILA.serveur est renseigné dans js/reglages.js.
   L'élève ne reçoit que son dossier ; le professeur reçoit tout après son mot de passe. */
(function () {
  const P = globalThis.PILA, S = P.stock; if (!P.serveur) return;
  const U = P.serveur.replace(/\/+$/, ""), JE = "pila-nivis:jeton", AT = "pila-nivis:attente", JP = "pila-nivis:prof";
  const vide = () => ({ v: 2, eleves: {}, travaux: [], visib: {}, perso: {} }), copie = o => JSON.parse(JSON.stringify(o));
  const boite = (st, k) => ({ lire() { try { return JSON.parse(st().getItem(k)); } catch { return null; } }, ecrire(v) { try { v === null ? st().removeItem(k) : st().setItem(k, JSON.stringify(v)); } catch { /* navigation privée : on garde en mémoire */ } } });
  const gElv = boite(() => localStorage, JE), gAtt = boite(() => localStorage, AT), gPrf = boite(() => sessionStorage, JP);
  let jEleve = gElv.lire(), jProf = gPrf.lire(), moi = null, rev = 0, attente = null, minuteur = null, envoi = null, ref = null, revReg = 0;
  const erreur = (raison, statut) => Object.assign(new Error(raison), { raison, statut });
  async function appel(m, a, c, j, o = {}) {
    let r; try { r = await fetch(U + a, { method: m, headers: { ...(c ? { "Content-Type": "application/json" } : {}), ...(j ? { Authorization: "Bearer " + j } : {}) }, body: c ? JSON.stringify(c) : undefined, signal: o.keepalive ? undefined : AbortSignal.timeout(20000), ...o }); } catch { throw erreur("reseau", 0); }
    let d = {}; try { d = await r.json(); } catch { throw erreur("reseau", r.status); } if (!r.ok) throw erreur(d.erreur || "serveur", r.status); return d;
  }
  const MOTS = { code: "Ce code n'existe pas. Vérifie-le avec ton professeur.", attendre: "Trop d'essais. Attends dix minutes, puis recommence.", reseau: "Connexion impossible. Vérifie Internet, puis recommence.", motdepasse: "Ce mot de passe n'est pas le bon.", "mot-de-passe-absent": "Le mot de passe du professeur n'est pas encore réglé chez Cloudflare (12 caractères au moins)." };
  S.message = e => MOTS[e.raison] || "Le service ne répond pas comme prévu. Recommence dans quelques minutes.";
  const signal = () => { const z = document.getElementById("attente"); if (z) z.hidden = !(attente && attente.echec); };

  /* --- Élève --- */
  function accueillir(d) {
    if (d.jeton) gElv.ecrire(jEleve = d.jeton); moi = d.eleve.code; rev = d.rev; const e = d.eleve, a = gAtt.lire();
    /* Travail fait pendant une coupure : il est remis dans la progression, puis envoyé. */
    if (a && a.code === moi) { e.prog = P.reunir(a.prog, e.prog); attente = { code: moi, prog: e.prog }; planifier(300); } else if (a) gAtt.ecrire(null);
    if (!S.profPret) { S.base = { ...vide(), eleves: { [moi]: e }, travaux: d.travaux, visib: d.visib, perso: d.perso }; S.publies(); P.oublier(); } else S.base.eleves[moi] = e;
  }
  const planifier = ms => { clearTimeout(minuteur); minuteur = setTimeout(vider, ms); };
  function vider(o) { if (envoi) return envoi.then(() => attente && !attente.echec ? vider(o) : null); if (!attente || !jEleve) return Promise.resolve(); return envoi = pousser(o).finally(() => { envoi = null; }); }
  async function pousser(o) {
    const a = attente; a.change = false; clearTimeout(minuteur);
    try {
      const r = await appel("POST", "/eleve/progression", { rev, prog: a.prog }, jEleve, o); rev = r.rev;
      if (r.prog) Object.assign(a.prog, P.reunir(a.prog, r.prog));
      if (attente === a && !a.change) { attente = null; gAtt.ecrire(null); } else if (attente) { attente.echec = false; planifier(1500); }
    } catch (e) {
      if (e.raison === "recommencer" && !a.repris) { a.repris = true; rev = -1; planifier(400); }
      else if (e.statut === 401) { gElv.ecrire(jEleve = null); moi = null; P.dire("Entre ton code à nouveau pour enregistrer ton travail.", 1); if (!/^#\/prof/.test(location.hash)) P.afficher(); }
      else { a.echec = true; a.repris = false; planifier(20000); }
    } signal();
  }
  Object.assign(S, {
    local: false, profPret: false,
    async ouvrir() {
      S.base = vide(); S.publies(); P.oublier(); S.panne = null;
      if (jEleve) try { accueillir(await appel("GET", "/eleve/dossier", null, jEleve)); } catch (e) { if (e.statut === 401) gElv.ecrire(jEleve = null); else S.panne = e; }
      if (/^#\/prof/.test(location.hash) && jProf) await S.chargerProf().catch(e => { if (e.statut !== 401) S.panne = e; });
    },
    async entrer(code) { accueillir(await appel("POST", "/eleve/entrer", { code })); },
    async sortir() { if (attente) await vider(); if (attente && !await P.demander("Ton dernier travail n'est pas encore enregistré", "Internet semble coupé. Si tu quittes maintenant, il sera perdu sur cet appareil.", [["Rester", 0, "sec"], ["Quitter quand même", 1, "danger"]])) return false; attente = null; gAtt.ecrire(null); gElv.ecrire(jEleve = null); if (!S.profPret) { S.base = vide(); S.publies(); P.oublier(); } moi = null; return true; },
    async progression(code, prog) { attente = { code, prog, change: true, echec: attente ? attente.echec : false, repris: false }; gAtt.ecrire({ code, prog }); planifier(1500); },
    signal,

    /* --- Professeur --- */
    async entrerProf(motdepasse) { gPrf.ecrire(jProf = (await appel("POST", "/prof/entrer", { motdepasse })).jeton); await S.chargerProf(); },
    sortirProf() { gPrf.ecrire(jProf = null); S.profPret = false; ref = null; S.base = vide(); S.publies(); P.oublier(); },
    async chargerProf() {
      try {
        const r = await appel("GET", "/prof/reglages", null, jProf), eleves = {}; let ap = "";
        for (; ;) { const d = await appel("GET", "/prof/eleves?apres=" + encodeURIComponent(ap), null, jProf); d.eleves.forEach(e => eleves[e.code] = e); if (d.fin) break; ap = d.eleves[d.eleves.length - 1].code; }
        revReg = r.rev; S.base = { v: 2, eleves, travaux: r.travaux || [], visib: r.visib || {}, perso: r.perso || {} }; ref = photo(); S.publies(); P.oublier(); S.profPret = true;
      } catch (e) { if (e.statut === 401) S.sortirProf(); throw e; }
    },
    /* Seules les différences partent : la progression d'un élève n'est jamais écrasée par l'écran du professeur. */
    enregistrer() { const t = file.then(ecrireProf); file = t.catch(() => { }); return t; },
    async ajouter(txt) {
      const o = S.verifier(txt), B = S.base, fus = []; let neufs = 0, maj = 0;
      for (const [c, e] of Object.entries(o.eleves)) { if (e.groupe === "Groupe fictif") continue; const x = B.eleves[c]; if (!x) { B.eleves[c] = e; neufs++; } else if (x.niveau === e.niveau) { maj++; if (e.prog || e.vu) fus.push({ code: c, rev: x.rev | 0, prog: P.reunir(x.prog, e.prog), vu: e.vu }); } }
      const gr = new Set(Object.values(B.eleves).map(e => e.groupe)); B.visib = { ...o.visib, ...B.visib }; B.travaux.push(...o.travaux.filter(t => gr.has(t.groupe) && !B.travaux.some(y => y.id === t.id)));
      for (const n of P.NIVEAUX) { const a = (o.perso || {})[n], b = B.perso[n] || {}; if (a) { const plus = k => [...(b[k] || []), ...(a[k] || []).filter(x => !(b[k] || []).some(y => y.id === x.id))]; B.perso[n] = { lex: { ...a.lex, ...b.lex }, sequences: plus("sequences"), seances: plus("seances"), activites: { ...a.activites, ...b.activites } }; } }
      await S.enregistrer(); let rates = 0; for (let i = 0; i < fus.length; i += 50) { const l = fus.slice(i, i + 50); rates += l.length - ((await appel("POST", "/prof/modifier", { fusions: l }, jProf)).reunis || 0); }
      await S.chargerProf(); return { neufs, maj, rates };
    }
  });
  Object.defineProperty(S, "session", { configurable: true, get: () => moi, set() { } });
  let file = Promise.resolve(); const photo = () => ({ aides: Object.fromEntries(Object.values(S.base.eleves).map(e => [e.code, e.aide])), reg: reg() }), reg = () => JSON.stringify({ travaux: S.base.travaux, visib: S.base.visib, perso: S.base.perso });
  async function ecrireProf() {
    P.oublier(); if (!S.profPret) throw erreur("session", 401); const B = S.base, n = photo(), c = {}, ajouts = Object.values(B.eleves).filter(e => !(e.code in ref.aides)).map(copie);
    const retraits = Object.keys(ref.aides).filter(k => !(k in n.aides)), aides = Object.fromEntries(Object.entries(n.aides).filter(([k, v]) => k in ref.aides && ref.aides[k] !== v));
    if (retraits.length) c.retraits = retraits; if (Object.keys(aides).length) c.aides = aides; if (n.reg !== ref.reg) { c.reglages = JSON.parse(n.reg); c.revReglages = revReg; }
    try {
      if (Object.keys(c).length) { const r = await appel("POST", "/prof/modifier", c, jProf); if (r.revReglages) revReg = r.revReglages; }
      for (let i = 0; i < ajouts.length; i += 60) await appel("POST", "/prof/modifier", { ajouts: ajouts.slice(i, i + 60) }, jProf);
      ref = n;
    } catch (e) {
      if (e.statut === 401) { S.sortirProf(); P.afficher(); e.dit = "Votre session est terminée. Entrez à nouveau votre mot de passe."; }
      else if (e.raison === "reglages") { await S.chargerProf().catch(() => { }); P.afficher(); e.dit = "Les contenus ont été changés dans un autre onglet. La page a été actualisée : refaites votre dernière modification."; }
      else { const a = e; await S.chargerProf().catch(() => { }); a.dit = "Enregistrement impossible. Vérifiez votre connexion, puis refaites la modification."; }
      throw e;
    }
  }
  addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && attente) vider(JSON.stringify(attente.prog).length < 60000 ? { keepalive: true } : {}); });
  addEventListener("online", () => attente && vider());
})();
