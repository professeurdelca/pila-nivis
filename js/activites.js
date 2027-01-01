/* Toutes les activités de l'élève. Chaque fonction reçoit (zone, act, X) :
   X.niv, X.aide, X.prog, X.maj(fn) enregistre, X.fin(score, total, options) affiche l'écran de fin. */
(function () {
  const P = globalThis.PILA, h = P.h, A = P.activites = {};
  const nomRole = r => [h("span", { "aria-hidden": "true" }, P.ROLES[r].signe + " "), P.ROLES[r].nom];
  const barre = (n, i, res) => h("div.avance", { role: "img", "aria-label": `Étape ${Math.min(i + 1, n)} sur ${n}` }, Array.from({ length: n }, (_, k) => h("i", { class: res && res[k] !== undefined ? (res[k] ? "ok" : "non") : k === i ? "ici" : "" })));

  /* --- Repérage des fonctions : un mot est choisi, on touche sa fonction, le mot suivant est choisi tout seul. --- */
  function reperage(zone, mots, X, { acquis = () => false, fini }) {
    const { aide, niv } = X, tags = {}, fixes = new Set(); let essais = 0, corrige = false, parfait = true;
    mots.forEach((m, i) => { if (m.role !== "-" && aide !== "defi" && acquis(m, i)) { tags[i] = m.role; fixes.add(i); } });
    const libres = () => mots.map((m, i) => i).filter(i => mots[i].role !== "-" && !fixes.has(i));
    let sel = libres()[0], etat = null;
    const presents = [...new Set(mots.map(m => m.role).filter(r => r !== "-"))], palette = aide === "pouce" ? Object.keys(P.ROLES).filter(r => presents.includes(r)) : Object.keys(P.ROLES).filter(r => niv.roles.includes(r) || presents.includes(r));
    const donner = r => { tags[sel] = r; const l = libres(); sel = l.find(i => i > sel && !tags[i]) ?? l.find(i => !tags[i]) ?? sel; dessiner("role-" + r); };
    const verifier = () => {
      essais++; const faux = libres().filter(i => tags[i] !== mots[i].role); if (faux.length) parfait = false;
      if (!faux.length || essais >= 2) { corrige = true; etat = "fin"; dessiner(); fini(parfait, essais); }
      else { etat = "erreur"; libres().forEach(i => { if (!faux.includes(i)) fixes.add(i); }); zone.dataset.faux = faux.length; faux.forEach(i => delete tags[i]); sel = faux[0]; dessiner(); }
    };
    function dessiner(focus) {
      const m = mots[sel], e = m && niv.lex[m.lex], reste = libres().filter(i => !tags[i]).length;
      P.poser(zone, h("div.pile",
        h("div.phrase", mots.map((w, i) => {
          const t = tags[i], ent = niv.lex[w.lex], c = aide !== "defi" ? P.couper(w.forme, ent) : null, faux = corrige && w.role !== "-" && t !== w.role, bon = w.role !== "-" && (fixes.has(i) || corrige) && !faux;
          return h("button.mot", { class: [w.role === "-" ? "liaison" : "", !corrige && i === sel ? "choisi" : "", w.neuf && !t ? "neuf" : "", bon ? "ok" : "", faux ? "non" : ""].join(" "), disabled: w.role === "-" || fixes.has(i) || corrige, "aria-label": `${w.forme}, ${w.role === "-" ? "mot de liaison" : t ? P.ROLES[t].nom : "à repérer"}`, onclick: () => { sel = i; dessiner(); } },
            h("span.lat", { lang: "la" }, c ? [c[0], h("u", c[1])] : w.forme), h("span.r", { style: t ? { color: P.ROLES[faux ? w.role : t].coul } : null }, t ? nomRole(faux ? w.role : t) : w.role === "-" ? "" : "?"));
        })),
        corrige ? (parfait ? null : h("div.retour.mal.pile.p", libres().map(i => { const w = mots[i]; return tags[i] === w.role ? null : h("p", h("b", w.forme), ` : ${P.expliquer(w.code)}, donc ${P.nomBas(w.role)} (et non ${P.nomBas(tags[i])}).`); }))) : [
          etat === "erreur" ? h("p.faux", { role: "alert" }, `${P.pl(+zone.dataset.faux, "mot")} à revoir. Regarde bien les terminaisons.`) : null,
          h("div.aide", { "aria-live": "polite" }, h("b.lat", m ? m.forme : ""), aide !== "defi" && e ? ` : ${P.sens(e)}` : "", aide === "pouce" && m ? h("span.gris", ` (${P.expliquer(m.code)})`) : null, aide === "defi" ? " : quelle est sa fonction ?" : null),
          h("div.fonctions", { role: "group", "aria-label": "Fonctions" }, palette.map(r => h("button", { id: "role-" + r, style: { "--c": P.ROLES[r].coul }, title: P.ROLES[r].q, "aria-pressed": tags[sel] === r ? "true" : "false", onclick: () => donner(r) }, nomRole(r)))),
          h("div.rang", h("button.btn", { disabled: reste > 0, onclick: verifier }, reste ? `Encore ${P.pl(reste, "mot")}` : "Vérifier"),
            h("details", h("summary.lien", "Comment trouver ?"), h("ul.pile.p.petit", palette.map(r => h("li", h("b", P.ROLES[r].nom), " : ", P.ROLES[r].q, aide === "pouce" ? ` (${P.ROLES[r].indice})` : "")))))]));
      if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    }
    dessiner();
  }

  function choix(options, bonne, apres, { unEssai } = {}) {
    let essais = 0; const z = h("div.choix"), ord = P.melanger(options);
    ord.forEach(o => z.append(h("button", { onclick: e => { essais++; const b = e.currentTarget; if (o === bonne) { b.classList.add("ok"); [...z.children].forEach(x => x.disabled = true); apres(essais === 1); } else { b.classList.add("non"); b.disabled = true; if (unEssai) { [...z.children].forEach((x, i) => { x.disabled = true; if (ord[i] === bonne) x.classList.add("ok"); }); apres(false); } } } }, o)));
    return z;
  }
  function jetons(fr, apres) {
    const mots = P.melanger(fr.split(/\s+/).map(t => t.replace(/[.,;:!?«»]/g, "")).filter(Boolean).map((t, id) => ({ t, id }))); let pos = [], premier = true;
    const z = h("div.pile"); const d = (msg) => P.poser(z, h("p", "Reconstitue la traduction en touchant les mots dans l'ordre."), h("div.depot.jetons", { "aria-label": "Ma traduction" }, pos.map(x => h("button", { "aria-pressed": "true", onclick: () => { pos = pos.filter(y => y !== x); d(); } }, x.t))), h("div.jetons", mots.filter(x => !pos.includes(x)).map(x => h("button", { onclick: () => { pos.push(x); d(); } }, x.t))), msg ? h("p.faux", { role: "alert" }, msg) : null,
      h("button.btn", { disabled: pos.length < mots.length, onclick: () => { if (P.pareil(pos.map(x => x.t).join(" "), fr)) { P.poser(z, h("p.bon", fr)); apres(premier); } else { premier = false; d("Pas tout à fait. Touche un mot placé pour le retirer."); } } }, "Vérifier la traduction")); d(); return z;
  }

  A.boule = (zone, act, X) => {
    let si = 0; const f = X.prog.faits[act.id]; if (f && f.b < f.t) si = f.b; const n = act.etapes.length, reussi = [];
    const etape = () => {
      const e = act.etapes[si], avant = si ? P.lireEtape(act.etapes[si - 1].w) : [], mots = P.lireEtape(e.w), reserve = avant.map(m => m.forme.toLowerCase() + m.role);
      mots.forEach(m => { const k = reserve.indexOf(m.forme.toLowerCase() + m.role); m.deja = k >= 0; if (k >= 0) reserve.splice(k, 1); m.neuf = si > 0 && !m.deja; });
      const rep = h("div"), tr = h("div"), suite = h("div"); let okRep = false;
      const boule = h("div", { style: { width: 2.2 + 3.6 * mots.length / P.lireEtape(act.etapes[n - 1].w).length + "rem", color: "var(--nuit)" } }, P.boule(mots.length, mots.length, { clair: 1, neuves: mots.length - avant.length, label: `Boule de neige de ${mots.length} mots` }));
      P.poser(zone, h("div.pile.g", h("div.fil", boule, h("div", { style: { flex: 1 } }, h("h2", act.titre), h("p.gris", `Phrase ${si + 1} sur ${n}`)), barre(n, si, reussi)), rep, tr, suite));
      reperage(rep, mots, X, { acquis: m => m.deja, fini: ok => { okRep = ok;
        P.poser(tr, h("div.pile", h("h3", "Que veut dire la phrase ?"), X.aide === "defi" ? jetons(e.fr, apres) : choix([e.fr, ...e.x.slice(0, X.aide === "pouce" ? 1 : 2)], e.fr, apres))); tr.scrollIntoView({ block: "nearest", behavior: "smooth" }); } });
      const apres = okTr => { const ok = okRep && okTr; reussi[si] = ok; X.maj(p => { P.noterPoints(p, e.p, ok); P.noterFait(p, act.id, si + 1, n); });
        P.poser(suite, h("div.pile", h("div.retour", h("p.bon", ok ? "Phrase comprise du premier coup !" : "Phrase comprise."), h("details", h("summary.lien", "Voir la règle"), e.p.map(k => h("p", h("b", X.niv.pts[k]), h("br"), X.niv.tips[k])))),
          h("div", h("button.btn.or", { onclick: () => { if (++si < n) { etape(); scrollTo(0, 0); } else X.fin(n, n, { mots: mots.length, titre: "La boule de neige est complète !" }); } }, si + 1 < n ? "Faire grossir la boule" : "Terminer")))); suite.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
    };
    etape();
  };

  /* --- Texte : lire, traduire, répondre --- */
  A.texte = (zone, act, X) => {
    let onglet = "lire", coul = X.aide === "pouce", tr = false; const lat = act.phrases.map(p => P.lirePhrase(p[0]));
    const phrase = (i, { mini } = {}) => {
      const fiche = h("div"); let ouvert = null;
      const l = h("p.lat", { lang: "la" }, lat[i].map((t, k) => [k ? " " : "", !t.mot ? t.texte : [t.avant, h("button.m", { class: coul && !mini && t.role !== "-" ? "col" : "", style: t.role !== "-" ? { "--c": P.ROLES[t.role].coul } : null, onclick: e => {
        l.querySelectorAll(".vu").forEach(x => x.classList.remove("vu")); if (ouvert === k) { ouvert = null; return P.poser(fiche); } ouvert = k; e.currentTarget.classList.add("vu"); const x = X.niv.lex[t.lex];
        P.poser(fiche, h("div.fiche-mot", { role: "status" }, h("b.lat", x ? x.e : t.forme), h("span", x ? x.fr : ""), X.aide === "defi" ? h("span", "À toi de trouver le cas et la fonction.") : h("span", `${t.forme} : ${P.expliquer(t.code) || "mot de liaison"}${t.role !== "-" ? ", " + P.nomBas(t.role) : ""}`))); } }, t.forme, coul && !mini && t.role !== "-" ? h("sup", { "aria-hidden": "true" }, P.ROLES[t.role].signe) : null), t.apres]]));
      return [l, fiche];
    };
    const lire = () => [h("div.rang", h("label.coche", h("input", { type: "checkbox", checked: coul, onchange: e => { coul = e.target.checked; d(); } }), "Fonctions en couleur"), X.aide !== "defi" ? h("label.coche", h("input", { type: "checkbox", checked: tr, onchange: e => { tr = e.target.checked; d(); } }), "Toutes les traductions") : null, h("span.gris.petit", "Touche un mot pour l'éclairer.")),
      h("div", act.phrases.map((p, i) => { const t = h("div"), ex = h("div"); if (tr) t.append(h("p.trad", p[1])); return h("div.vers", phrase(i), t, h("div.rang", tr || X.aide === "defi" ? null : h("button.lien", { onclick: e => { const vu = t.firstChild; P.poser(t, vu ? null : h("p.trad", p[1])); e.currentTarget.textContent = vu ? "Voir la traduction" : "Cacher la traduction"; } }, "Voir la traduction"),
        lat[i].some(x => x.mot && x.role !== "-") ? h("button.lien", { onclick: () => { if (ex.firstChild) return P.poser(ex); const b = h("div"), m = h("div"); P.poser(ex, h("div.bloc", b, m)); reperage(b, lat[i].filter(x => x.mot).map(x => ({ ...x, pieges: [] })), X, { fini: ok => P.poser(m, h("p", { class: ok ? "bon" : "" }, ok ? "Tout est juste !" : "Relis les corrections, puis passe à la phrase suivante.")) }); } }, "Repérer les fonctions") : null), ex); })),
      act.questions.length ? h("div.pile", h("h3", act.qt || "Questions"), act.questions.map(([q, r]) => h("details.bloc", h("summary", h("b", q)), h("p", { style: { "margin-top": ".5rem" } }, r)))) : null,
      h("div", h("button.btn.or", { onclick: () => { X.maj(p => P.noterFait(p, act.id, 1, 1)); X.fin(1, 1, { titre: "Texte lu !" }); } }, "J'ai lu ce texte"))];
    const cle = i => act.id + "/" + i; let ti = act.phrases.findIndex((_, i) => !X.prog.trad[cle(i)]); if (ti < 0) ti = 0;
    const traduire = () => {
      const t = X.prog.trad[cle(ti)], zt = h("textarea", { id: "ma-trad", value: t ? t.t : "", placeholder: "Ma traduction…" }), res = h("div"); const n = act.phrases.length;
      const montrer = () => { const c = X.prog.trad[cle(ti)]; P.poser(res, h("div.pile", h("div", h("p.gris", "Traduction de référence"), h("p.trad", act.phrases[ti][1])), h("p", "Compare. Ta traduction peut être juste avec d'autres mots."), h("div.rang", [["ok", "J'ai compris"], ["presque", "Presque"], ["revoir", "À revoir"]].map(([v, x]) => h("button.puce", { "aria-pressed": c && c.a === v ? "true" : "false", onclick: () => { X.maj(p => { p.trad[cle(ti)].a = v; }); const s = act.phrases.findIndex((_, i) => !X.prog.trad[cle(i)]); if (s >= 0) { ti = s; d(); document.getElementById("ma-trad").focus(); } else { X.maj(p => P.noterFait(p, act.id, 1, 1)); X.fin(1, 1, { titre: "Texte entièrement traduit !" }); } } }, x))))); };
      if (t) setTimeout(montrer);
      return h("div.pile", h("div.fil", h("p.gris", `Phrase ${ti + 1} sur ${n}`), barre(n, ti, act.phrases.map((_, i) => X.prog.trad[cle(i)] ? true : undefined))), phrase(ti, { mini: 1 }), h("label", h("span.nom", "Ma traduction"), zt),
        h("div.rang", h("button.btn", { onclick: () => { const v = zt.value.trim(); if (!v) return P.dire("Écris d'abord ta traduction.", 1); X.maj(p => { p.trad[cle(ti)] = { t: v.slice(0, 2000), d: P.jour() }; P.noterJour(p); }); montrer(); } }, "Enregistrer et comparer"), ti ? h("button.btn.sec", { onclick: () => { ti--; d(); } }, "Phrase précédente") : null, ti < n - 1 ? h("button.btn.sec", { onclick: () => { ti++; d(); } }, "Phrase suivante") : null), res);
    };
    const d = () => P.poser(zone, h("div.pile.g", h("div", h("h2", act.titre), h("p.gris", act.source || "")), h("div.onglets", { role: "tablist" }, [["lire", "Lire et décortiquer"], ["trad", "Traduire"]].map(([k, t]) => h("button", { role: "tab", "aria-selected": onglet === k ? "true" : "false", onclick: () => { onglet = k; d(); } }, t))), onglet === "lire" ? lire() : traduire()));
    d();
  };

  /* --- Quiz, et tout ce qui se joue question par question --- */
  function serie(zone, titre, questions, X, { fini, sous }) {
    let ord = P.melanger(questions.map((_, i) => i)), i = 0, res = []; const total = questions.length; let complet = true, premier = null;
    const go = () => {
      if (i >= ord.length) { const s = res.filter(Boolean).length, err = ord.filter((_, k) => !res[k]); if (complet) { premier = s; fini(s, total); } return X.fin(s, ord.length, { titre: complet ? "Quiz terminé !" : "Erreurs retravaillées !", extra: err.length ? h("button.btn", { onclick: () => { ord = P.melanger(err); i = 0; res = []; complet = false; go(); } }, `Refaire mes ${P.pl(err.length, "erreur")}`) : null, zone }); }
      const q = questions[ord[i]], ap = h("div");
      P.poser(zone, h("div.pile.g", h("div.fil", h("h2", titre), barre(ord.length, i, res)), h("div.pile", q.etape || sous ? h("p.gris", q.etape || sous) : null, h("p.enonce", q.question), choix(q.choix, q.choix[q.reponse], ok => { res[i] = ok; if (q.note) q.note(ok); P.poser(ap, h("div.pile", h("div.retour", { class: ok ? "" : "mal", role: "status" }, h("p", { class: ok ? "bon" : "faux" }, ok ? "Bonne réponse !" : "Ce n'est pas ça."), h("p", q.explication)), h("div", h("button.btn", { onclick: () => { i++; go(); scrollTo(0, 0); } }, i + 1 < ord.length ? "Question suivante" : "Voir mon score")))); ap.querySelector(".btn").focus({ preventScroll: true }); ap.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, { unEssai: true }), ap)));
    }; go();
  }
  A.quiz = (zone, act, X) => serie(zone, act.titre, act.questions, X, { fini: (s, t) => X.maj(p => P.noterFait(p, act.id, s, t)) });

  A.vocab = (zone, act, X) => {
    const N = X.niv, { serie: mots } = P.motsDuJour(N, X.visib, X.prog, 10); if (!mots.length) return P.poser(zone, h("div.pile", h("h2", "Vocabulaire du jour"), h("p", "Tout est à jour. Les mots appris reviendront dans quelques jours."), h("div", h("a.btn", { href: "#/" }, "Retour au parcours"))));
    const tous = Object.keys(N.lex).filter(k => N.lex[k].fr.length < 60);
    const qs = mots.map(k => { const e = N.lex[k], v = X.prog.vocab[k], inv = v && v.b >= 3, th = N.themes.find(t => t.mots.includes(k)); const rep = inv ? e.e : e.fr, pris = new Set([P.normal(rep), P.normal(P.sens(e))]);
      const cand = [...P.melanger((th ? th.mots : []).filter(x => N.lex[x])), ...P.melanger(tous)].filter(x => { const y = N.lex[x], s = P.normal(inv ? y.e : y.fr), s2 = P.normal(P.sens(y)); if (P.normal(y.e) === P.normal(e.e) || pris.has(s) || pris.has(s2)) return false; pris.add(s); pris.add(s2); return true; }).slice(0, X.aide === "pouce" ? 2 : 3);
      return { etape: !v ? "Nouveau mot" : inv ? "Mot déjà vu : retrouve le latin" : "Mot à revoir", question: inv ? e.fr : e.e, choix: [rep, ...cand.map(x => inv ? N.lex[x].e : N.lex[x].fr)], reponse: 0, explication: `${e.e} : ${e.fr}`, note: ok => X.maj(p => { P.noterMot(p, k, ok); }) }; });
    serie(zone, "Vocabulaire du jour", qs, X, { fini: (s, t) => X.maj(p => P.noterFait(p, "vocab", s, t)) });
  };
  A.eclair = (zone, act, X) => serie(zone, "Formes éclair", P.eclair(act.fiche, 10), X, { sous: act.fiche.titre, fini: () => X.maj(p => P.noterJour(p)) });

  A.inverse = (zone, act, X) => {
    const src = P.visibles(X.niv, X.visib).filter(a => a.type === "boule"), vus = src.filter(a => X.prog.faits[a.id]), ph = P.melanger((vus.length ? vus : src).flatMap(a => a.etapes)).slice(0, 5); let i = 0; const res = [];
    if (!ph.length) return P.poser(zone, h("p", "Aucune phrase publiée pour l'instant."));
    const go = () => { if (i >= ph.length) return X.fin(res.filter(Boolean).length, ph.length, { titre: "Traduit en latin !", rejouer: true });
      const e = ph[i], mots = P.lireEtape(e.w).map(m => { const f = P.melanger(P.pieges(m, X.niv.lex[m.lex])).slice(0, X.aide === "defi" ? 3 : X.aide === "pouce" ? 1 : 2); return { m, op: f.length ? P.melanger([m.forme, ...f]) : null }; }), ch = {}; let premier = true, bon = false;
      const d = verif => P.poser(zone, h("div.pile.g", h("div.fil", h("h2", "Du français au latin"), barre(ph.length, i, res)), h("p.enonce", e.fr), h("div.pile", mots.map(({ m, op }, k) => op ? h("div.rang", { role: "group", "aria-label": "Mot " + (k + 1) }, h("span.gris.petit", { style: { width: "9rem" } }, X.aide === "defi" ? "" : X.aide === "pouce" ? P.expliquer(m.code) : P.sens(X.niv.lex[m.lex])), h("div.jetons.lat", { lang: "la" }, op.map(o => h("button", { disabled: bon, "aria-pressed": ch[k] === o ? "true" : "false", class: verif && ch[k] === o ? (o === m.forme ? "ok" : "non") : "", onclick: () => { ch[k] = o; d(); } }, o)))) : h("div.rang", h("span.vide", { style: { width: "9rem" } }), h("span.lat", m.forme)))),
        h("p.lat.aide", { lang: "la" }, mots.map(({ m, op }, k) => op ? ch[k] || "…" : m.forme).join(" ")), verif ? h("p", { class: bon ? "bon" : "faux", role: "status" }, bon ? "La phrase latine est juste !" : "Certaines formes ne vont pas : corrige celles en rouge.") : null,
        h("div", bon ? h("button.btn", { onclick: () => { i++; go(); scrollTo(0, 0); } }, i + 1 < ph.length ? "Phrase suivante" : "Terminer") : h("button.btn", { disabled: mots.some((x, k) => x.op && !ch[k]), onclick: () => { bon = mots.every((x, k) => !x.op || ch[k] === x.m.forme); if (premier) { res[i] = bon; X.maj(p => { P.noterPoints(p, e.p, bon); P.noterJour(p); }); premier = false; } d(true); } }, "Vérifier")))); d(); }; go();
  };

  A.trous = (zone, act, X) => {
    const etat = act.textes.map(t => ({ parts: P.lireTrous(t.texte), v: {}, ici: 0, verif: false })); const scores = act.textes.map(() => null);
    const tout = etat.reduce((n, e) => n + e.parts.filter(x => x.reponses).length, 0);
    etat.forEach((e, i) => { const t = e.parts.filter(x => x.reponses), propres = t.map(x => x.reponses[0]); const autres = act.textes[i].pieges || P.melanger([...new Set(etat.flatMap((o, j) => j === i ? [] : o.parts.filter(x => x.reponses).map(x => x.reponses[0])))].filter(w => !propres.some(p => P.pareil(p, w)))).slice(0, 4); e.banque = P.melanger([...propres, ...(X.aide === "standard" ? autres : [])]).map((w, id) => ({ w, id })); });
    const zs = act.textes.map(() => h("section.bloc"));
    const bon = (x, v) => v !== undefined && x.reponses.some(r => P.pareil(r, v));
    const un = i => { const e = etat[i], tr = e.parts.filter(x => x.reponses), val = x => X.aide === "defi" ? e.v[x.trou] : (e.v[x.trou] || {}).w;
      const cls = x => (e.verif ? (bon(x, val(x)) ? "ok t" : "non t") : "") + (X.aide !== "defi" && e.ici === x.trou && !e.verif ? " ici" : "");
      P.poser(zs[i], h("h3", act.textes[i].titre), h("p.trous", e.parts.map(x => x.texte !== undefined ? x.texte : X.aide === "defi" ? h("input", { "aria-label": `Trou ${x.trou + 1}`, value: e.v[x.trou] || "", class: cls(x), autocomplete: "off", style: { width: Math.max(6, x.reponses[0].length + 3) + "ch" }, oninput: ev => { e.v[x.trou] = ev.target.value; ev.target.className = ""; } }) : h("button", { class: cls(x), "aria-label": `Trou ${x.trou + 1} : ${val(x) || "vide"}`, onclick: () => { if (e.ici === x.trou || e.verif) delete e.v[x.trou]; e.ici = x.trou; e.verif = false; un(i); } }, val(x) || "…"))),
        X.aide !== "defi" ? h("div.jetons", { role: "group", "aria-label": "Mots à placer" }, e.banque.map(b => h("button", { disabled: Object.values(e.v).includes(b), onclick: () => { e.v[e.ici] = b; e.verif = false; const s = tr.find(x => !e.v[x.trou]); if (s) e.ici = s.trou; un(i); } }, b.w))) : h("p.gris.petit", "Écris chaque mot. Les accents et les majuscules ne comptent pas."),
        h("div.rang", h("button.btn", { onclick: () => { const s = tr.filter(x => bon(x, val(x))).length; e.verif = true; scores[i] = Math.max(scores[i] || 0, s); un(i); P.dire(s === tr.length ? "Texte complet, bravo !" : `${s} sur ${tr.length}. Corrige les cases rouges.`, s !== tr.length); X.maj(p => P.noterFait(p, act.id, scores.reduce((a, b) => a + (b || 0), 0), tout)); if (etat.every((o, j) => scores[j] === o.parts.filter(x => x.reponses).length)) bas.hidden = false; } }, "Vérifier"), e.verif ? h("button.btn.sec", { onclick: () => { tr.forEach(x => { if (X.aide === "defi") e.v[x.trou] = x.reponses[0]; else { delete e.v[x.trou]; } }); if (X.aide !== "defi") tr.forEach(x => { e.v[x.trou] = e.banque.find(b => b.w === x.reponses[0] && !Object.values(e.v).includes(b)); }); un(i); } }, "Voir les réponses") : null)); };
    const bas = h("div", h("button.btn.or", { onclick: () => X.fin(tout, tout, { titre: "Tous les textes sont complets !" }) }, "Terminer")); bas.hidden = true;
    P.poser(zone, h("div.pile.g", h("h2", act.titre), zs, bas)); etat.forEach((_, i) => un(i));
  };

  A.cartes = (zone, act, X) => {
    let q = P.melanger(act.cartes.map((_, i) => i)), dos = false, inv = false; const su = new Set(), t = act.cartes.length;
    const d = foc => { if (!q.length) return X.fin(t, t, { titre: "Toutes les cartes sont sues !", rejouer: true }); const c = act.cartes[q[0]], face = inv ? !dos : dos;
      P.poser(zone, h("div.pile.g", h("div.fil", h("h2", act.titre), h("p.gris", `${su.size} sur ${t} sues`), h("button.btn.sec.mini", { onclick: () => { inv = !inv; dos = false; d(); } }, "Inverser recto et verso")),
        h("button.carte", { class: dos ? "dos" : "", "aria-live": "polite", onclick: () => { dos = !dos; d(1); } }, face ? c[1] : c[0]), dos ? h("div.deux", h("button.btn.sec", { onclick: () => { q.push(q.shift()); dos = false; d(1); } }, "À revoir"), h("button.btn", { onclick: () => { su.add(q.shift()); dos = false; X.maj(p => P.noterFait(p, act.id, su.size, t)); d(1); } }, "Je savais")) : h("p.gris", { style: { "text-align": "center" } }, "Dis la réponse dans ta tête, puis touche la carte.")));
      if (foc) zone.querySelector(".carte").focus({ preventScroll: true }); }; d();
  };

  A.ordre = (zone, act, X) => {
    const ev = act.evenements, t = ev.length; let o; do o = P.melanger(ev.map((_, i) => i)); while (t > 1 && o.every((x, i) => x === i)); let v = false, tire = null;
    const bouge = (a, b) => { if (b < 0 || b >= t) return; const [x] = o.splice(a, 1); o.splice(b, 0, x); v = false; d(); };
    const d = () => { const s = o.filter((x, i) => x === i).length; P.poser(zone, h("div.pile.g", h("div", h("h2", act.titre), h("p", act.consigne || "Range les événements du plus ancien au plus récent.")), h("ol.ordre", o.map((x, i) => h("li", { class: v && x === i ? "ok" : "", draggable: "true", ondragstart: e => { tire = i; e.dataTransfer.setData("text/plain", i); }, ondragover: e => e.preventDefault(), ondrop: e => { e.preventDefault(); if (tire !== null) bouge(tire, i); tire = null; } }, h("span", `${i + 1}. ${ev[x]}`), h("button.btn.sec", { "aria-label": `Monter : ${ev[x]}`, disabled: !i, onclick: () => bouge(i, i - 1) }, "▲"), h("button.btn.sec", { "aria-label": `Descendre : ${ev[x]}`, disabled: i === t - 1, onclick: () => bouge(i, i + 1) }, "▼")))),
      v ? h("p", { role: "status", class: s === t ? "bon" : "" }, s === t ? "L'ordre est juste !" : `${P.pl(s, "élément bien placé", "éléments bien placés")} sur ${t}, en vert. Déplace les autres.`) : null, h("div.rang", v && s === t ? h("button.btn.or", { onclick: () => X.fin(t, t, { titre: "Tout est dans l'ordre !" }) }, "Terminer") : h("button.btn", { onclick: () => { v = true; X.maj(p => P.noterFait(p, act.id, o.filter((x, i) => x === i).length, t)); d(); } }, "Vérifier")))); }; d();
  };

  A.grammaire = (zone, act, X) => {
    let ong = "cours"; const cases = P.casesDe(act);
    const noter = (sous, s, t) => X.maj(p => { P.noterFait(p, act.id + "#" + sous, s, t); const b = ["tableau", "quiz"].filter(k => { const f = p.faits[act.id + "#" + k]; return f && f.b / f.t >= .7; }).length; P.noterFait(p, act.id, b, 2); });
    const table = (t, cel) => h("div.defile", h("table.gram", h("caption.cache", t.titre), h("thead", h("tr", t.colonnes.map(c => h("th", { scope: "col" }, c || "")))), h("tbody", t.lignes.map((l, b) => h("tr", l.map((x, c) => c ? h("td", cel ? cel(x, b, c) : x) : h("th", { scope: "row" }, x)))))));
    const cours = () => h("div.pile.g", act.rappel.tables.map(t => h("section.pile.p", h("h3", t.titre), table(t))), h("section.pile.p", h("h3", "À retenir"), h("ul.pile.p", act.rappel.aRetenir.map(x => h("li", x)))), act.vocabulaire ? h("section.pile.p", h("h3", "Vocabulaire"), h("ul.mots", act.vocabulaire.map(x => h("li.lat", { style: { "font-weight": 400 } }, x)))) : null, h("div", h("button.btn", { onclick: () => { ong = "tableau"; d(); } }, "Compléter le tableau")));
    const tableau = () => {
      const val = {}; let ici = cases[0].cle, v = false, vu = false; const z = h("div.pile.g"), pouce = X.aide === "pouce"; const att = c => pouce || X.aide === "standard" ? (c.radical ? c.fin : c.forme) : c.forme; const ok = c => { const a = (val[c.cle] || "").replace(/\s+/g, "").replace(/^-/, ""); return P.pareil(a, att(c)) || P.pareil(a, c.forme); };
      const dd = () => { P.poser(z, h("p", pouce ? "Touche une case, puis sa terminaison." : X.aide === "standard" ? "Écris la terminaison. Sans radical, écris la forme entière." : "Écris chaque forme entière."), act.tableaux.map((t, a) => { const cs = cases.filter(c => c.t === a), banque = [...new Set(cs.map(att))].sort();
        return h("section.pile.p", h("h3", t.titre), table(t, (x, b, c) => { const k = cases.find(y => y.cle === `${a}-${b}-${c}`); if (!k) return x; const cl = v ? (ok(k) ? "ok t" : "non t") : ""; if (vu) return h("span.bon", k.forme);
          return pouce ? h("span.cel", k.radical, h("button", { class: cl + (ici === k.cle && !v ? " ici" : ""), "aria-label": `${k.nomLigne}, ${k.nomCol}`, onclick: () => { ici = k.cle; v = false; dd(); } }, val[k.cle] || "…")) : h("span.cel", X.aide === "standard" ? k.radical : "", h("input", { "aria-label": `${k.nomLigne}, ${k.nomCol}`, class: cl, value: val[k.cle] || "", autocomplete: "off", autocapitalize: "none", spellcheck: "false", oninput: e => { val[k.cle] = e.target.value; e.target.className = ""; } })); }),
          pouce && !vu ? h("div.jetons.lat", banque.map(w => h("button", { onclick: () => { const c = cs.find(y => y.cle === ici) || cs.find(y => !val[y.cle]); if (!c) return; val[c.cle] = w; v = false; const s = cs.find(y => !val[y.cle]) || cases.find(y => !val[y.cle]); if (s) ici = s.cle; dd(); } }, w))) : null); }),
        v ? h("p", { role: "status", class: cases.every(ok) ? "bon" : "faux" }, `${cases.filter(ok).length} sur ${cases.length}`) : null,
        h("div.rang", h("button.btn", { disabled: vu, onclick: () => { v = true; const s = cases.filter(ok).length; noter("tableau", s, cases.length); dd(); if (s === cases.length) P.dire("Tableau complet, bravo !"); } }, "Vérifier"), v ? h("button.btn.sec", { onclick: () => { vu = !vu; dd(); } }, vu ? "Cacher les réponses" : "Voir les réponses") : null, h("button.btn.sec", { onclick: () => { ong = "quiz"; d(); } }, "Passer au quiz"))); }; dd(); return z; };
    const d = () => { const z = h("div"); P.poser(zone, h("div.pile.g", h("h2", act.titre), h("div.onglets", { role: "tablist" }, [["cours", "Je révise"], ["tableau", "Je complète"], ["quiz", "Je m'entraîne"], ["eclair", "Formes éclair"]].map(([k, t]) => h("button", { role: "tab", "aria-selected": ong === k ? "true" : "false", onclick: () => { ong = k; d(); } }, t))), z));
      if (ong === "cours") P.poser(z, cours()); else if (ong === "tableau") P.poser(z, tableau()); else if (ong === "quiz") serie(z, "Je m'entraîne", act.quiz, X, { fini: (s, t) => noter("quiz", s, t) }); else serie(z, "Formes éclair", P.eclair(act, 10), X, { fini: () => X.maj(p => P.noterJour(p)) }); }; d();
  };
})();
