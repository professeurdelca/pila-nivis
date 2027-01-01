/* Espace élève : connexion, parcours, entraînement, lexique, progrès. */
(function () {
  const P = globalThis.PILA, h = P.h, E = P.eleve = {};
  const S = () => P.stock;
  let ctx = null, apercu = null;
  E.apercu = v => { apercu = v; ctx = null; };
  E.contexte = () => {
    const ses = apercu ? null : S().session, e = apercu || (ses && S().base.eleves[ses]); if (!e) return null;
    if (ctx && ctx.code === e.code) { ctx.niv = S().niveau(e.niveau); ctx.aide = e.aide; ctx.visib = apercu ? tout(ctx.niv) : S().base.visib; return ctx; }
    const niv = S().niveau(e.niveau), prog = { ...P.progVide(), ...(e.prog ? structuredClone(e.prog) : {}) };
    return ctx = { code: e.code, eleve: e, niv, aide: e.aide, prog, apercu: !!apercu, visib: apercu ? tout(niv) : S().base.visib,
      maj(fn) { fn(prog); P.noterJour(prog); if (!apercu) S().progression(e.code, prog).catch(() => P.dire("Ta progression n'a pas pu être enregistrée sur cet appareil.", 1)); } };
  };
  const tout = niv => Object.fromEntries(Object.keys(niv.acts).map(k => [k, true]));
  E.quitter = async () => { if (!apercu && !await S().sortir()) return; ctx = null; apercu = null; location.hash = "#/"; P.afficher(); };

  E.cadre = (page, ...contenu) => {
    const X = E.contexte(); document.body.className = "eleve";
    const lien = (k, href, t, i) => h("a", { href, "aria-current": page === k ? "page" : null }, P.icone(i), t);
    return [X && X.apercu ? h("div.bandeau", `Aperçu élève de ${X.niv.id}, aide « ${P.AIDES[X.aide]} ». Rien n'est enregistré. `, h("button", { onclick: () => { E.apercu(null); location.hash = "#/prof/contenus"; } }, "Revenir à l'espace professeur")) : null,
      h("header.tete", h("div.tete-in", h("a.marque", { href: "#/" }, P.boule(19, 19), "Pila nivis"), X ? h("nav", { "aria-label": "Principal" }, lien("parcours", "#/", "Parcours", "route"), lien("exercer", "#/exercer", "S'entraîner", "boule"), lien("lexique", "#/lexique", "Lexique", "texte"), lien("progres", "#/progres", "Progrès", "progres")) : h("span", { style: { flex: 1 } }),
        h("button.outil", { onclick: P.reglerAffichage, "aria-label": "Régler l'affichage" }, P.icone("aa"), h("span.txt", "Affichage")), X ? h("button.outil", { onclick: E.quitter, "aria-label": "Se déconnecter" }, X.apercu ? "Fermer" : "Quitter") : null)), h("div.frise"), h("div.bandeau", { id: "attente", hidden: true, role: "status" }, "Internet est coupé. Ton travail est gardé sur cet appareil et sera envoyé dès que possible."), ...contenu];
  };

  E.connexion = () => {
    const champ = h("input.code", { id: "code", placeholder: "4B-7KQ3", autocomplete: "off", autocapitalize: "characters", spellcheck: "false", maxlength: 12 }), err = h("p.faux", { role: "alert" }), bt = h("button.btn", { type: "submit" }, "Entrer");
    const form = h("form.pile", { onsubmit: async e => { e.preventDefault(); err.textContent = ""; bt.disabled = true; try { await S().entrer(P.lireCode(champ.value)); ctx = null; location.hash = "#/"; P.afficher(); } catch (x) { err.textContent = S().message(x); } bt.disabled = false; } },
      h("label", { for: "code" }, h("span.nom", "Mon code"), champ), err, bt, h("p.petit.gris", "Ton professeur te donne ce code. Le site ne connaît ni ton nom ni ton adresse."));
    return E.cadre(null, h("div.accueil", h("div.connexion", h("div", P.boule(61, 61), h("h1", "Pila nivis"), h("p.quoi", "Le latin fait boule de neige : à chaque mot compris, la phrase grossit.")), form)), h("main", S().local ? h("div.pile", h("h2", "Version d'essai"), h("p", "Le site fonctionne pour l'instant sur cet ordinateur seulement. Pour le découvrir comme un élève, choisis un niveau :"),
      h("div.rang", P.NIVEAUX.map(n => h("button.btn.sec", { onclick: () => { E.apercu({ code: "APERCU", niveau: n, aide: "standard" }); P.afficher(); } }, "Élève de " + n)), h("a.btn", { href: "#/prof" }, "Espace professeur"))) : h("a.lien", { href: "#/prof" }, "Espace professeur")));
  };

  E.panne = () => E.cadre(null, h("main.etroit.pile", h("h1", "Pila nivis ne répond pas"), h("p", "Vérifie que tu es bien connecté à Internet, puis réessaie."), h("div", h("button.btn", { onclick: () => location.reload() }, "Réessayer"))));

  const poids = a => a.type === "boule" ? a.etapes.length : 3, poses = (a, p) => Math.round(P.part(a, p) * poids(a) - .01);
  const encours = {};
  const tess = (l, p) => [l.reduce((n, a) => n + poids(a), 0), l.reduce((n, a) => n + poses(a, p), 0)];
  const etat = (a, p) => { const f = p.faits[a.id]; if (!f) return null; if (P.termine(a, p)) return h("span.etat.bon", a.type === "texte" || a.type === "boule" || a.type === "cartes" || a.type === "grammaire" ? "Terminé" : `${f.b}/${f.t}`); return h("span.etat.gris", `${f.b}/${f.t}`); };
  const ligne = (a, X) => h("li", h("button.act", { class: P.termine(a, X.prog) ? "fini" : "", onclick: () => location.hash = "#/a/" + a.id }, P.icone(a.type), h("span", h("b", a.titre), h("span.gris.petit", P.NOMS[a.type] + (a.sous ? " : " + a.sous : ""))), h("span.rang", a.aValider && X.apercu && !P.publie(a, S().base.visib) ? h("span.etiq", "non publié") : null, etat(a, X.prog))));

  E.parcours = () => {
    const X = E.contexte(), vis = P.visibles(X.niv, X.visib), [t, f] = tess(vis, X.prog), pro = P.prochaine(X.niv, X.visib, X.prog, S().base.travaux, X.eleve);
    const phr = { travail: "Ton professeur te demande", vocab: `${pro.nb} mots à revoir aujourd'hui`, reprendre: "Reprends où tu t'es arrêté", suite: f ? "La suite de ton parcours" : "Ta première étape", fini: "Tout est terminé, bravo ! Entretiens ta mémoire" }[pro.raison];
    const trav = P.travauxDe(S().base.travaux, X.eleve).filter(x => !P.travailFait(x, X.niv, X.prog) && x !== pro.travail && (x.act === "vocab" || vis.some(a => a.id === x.act)));
    const m = P.motsDuJour(X.niv, X.visib, X.prog);
    return E.cadre("parcours", h("section.accueil", h("div.accueil-in", h("div.pile", h("p.quoi", phr, pro.travail && pro.travail.date ? `, pour ${P.dateFr(pro.travail.date)}` : ""), h("h1", pro.act.titre), h("p.quoi", pro.travail && pro.travail.note ? pro.travail.note : pro.act.sc ? `${P.NOMS[pro.act.type]}, ${pro.act.sc.num.toLowerCase()}` : "Dix mots, trois minutes"), h("div.rang", h("a.btn.or", { href: "#/a/" + pro.act.id }, X.prog.faits[pro.act.id] && pro.act.type !== "vocab" ? "Continuer" : "Commencer"), pro.act.id !== "vocab" && m.serie.length && f ? h("a.btn.sec", { href: "#/a/vocab" }, "Vocabulaire du jour") : null),
      trav.length ? h("ul.trav", { "aria-label": "Autres travaux demandés" }, trav.map(x => h("li", h("button", { onclick: () => location.hash = "#/a/" + x.act }, (x.act === "vocab" ? "Vocabulaire du jour" : X.niv.acts[x.act].titre) + (x.date ? `, pour ${P.dateFr(x.date)}` : ""))))) : null),
      h("figure", P.boule(t, f), h("figcaption", f ? `${f} tesselles posées sur ${t}` : "Chaque réussite pose une tesselle")))),
      h("main", [...X.niv.sequences].reverse().map(q => { const se = q.seances.map(s => [s, vis.filter(a => a.sc.id === s.id)]).filter(x => x[1].length); const cour = pro.act.sq ? pro.act.sq.id === q.id : q === X.niv.sequences.filter(y => vis.some(a => a.sq.id === y.id)).pop(), [A, B] = tess(se.flatMap(x => x[1]), X.prog); return se.length ? h("details.seq", { open: encours[q.id] ?? cour, ontoggle: e => encours[q.id] = e.target.open }, h("summary", h("h2", q.titre), h("span.gris", `${q.sous ? q.sous + ", " : ""}${B} tesselles sur ${A}`)), h("ol.seances", se.map(([s, l]) => { const [a, b] = tess(l, X.prog); return h("li.seance", P.boule(a, b, { clair: 1, label: `${b} tesselles sur ${a}` }), h("div", h("h3", h("small", s.num), s.titre), h("ul.acts", l.map(x => ligne(x, X))))); }))) : null; })));
  };

  let filtre = "tout";
  E.exercer = () => {
    const X = E.contexte(), vis = P.visibles(X.niv, X.visib), types = [...new Set(vis.map(a => a.type))], m = P.motsDuJour(X.niv, X.visib, X.prog), fiches = vis.filter(a => a.type === "grammaire");
    const libre = (id, ty, t, d) => h("li", h("button.act", { onclick: () => location.hash = "#/a/" + id }, P.icone(ty), h("span", h("b", t), h("span.gris.petit", d))));
    return E.cadre("exercer", h("main.pile.g", h("div.pile.p", h("h1", "S'entraîner"), h("ul.acts", libre("vocab", "vocab", "Vocabulaire du jour", m.dus ? `${P.pl(m.dus, "mot")} à revoir` : m.neufs ? "Dix nouveaux mots" : "Tout est à jour"), vis.some(a => a.type === "boule") ? libre("inverse", "inverse", "Du français au latin", "Cinq phrases à écrire en latin, en choisissant les bonnes formes") : null, fiches.map(f => libre("eclair:" + f.id, "grammaire", "Formes éclair : " + f.titre, "Dix formes, au hasard")))),
      h("div.pile", h("h2", "Toutes les activités"), h("div.rang", [["tout", "Tout"], ...types.map(t => [t, P.NOMS[t]])].map(([k, t]) => h("button.puce", { "aria-pressed": filtre === k ? "true" : "false", onclick: () => { filtre = k; const y = scrollY; P.afficher(); scrollTo(0, y); } }, t))), h("ul.acts", vis.filter(a => filtre === "tout" || a.type === filtre).map(a => ligne(a, X))))));
  };

  E.lexique = () => {
    const X = E.contexte(), N = X.niv; let q = "", az = false, vus = false; const connus = new Set(P.motsVus(N, X.visib)), z = h("div.pile.g");
    const mots = ks => h("ul.mots", ks.map(k => { const v = X.prog.vocab[k]; return h("li", h("span.lat", { lang: "la" }, N.lex[k].e), " ", N.lex[k].fr, v ? h("span.petit.gris", v.b >= 4 ? " (su)" : " (en cours)") : null); }));
    const d = () => { const s = new Set(), ok = k => { const e = N.lex[k]; if (!e || (vus && !X.prog.vocab[k]) || (!X.apercu && !connus.has(k) && !N.themes.some(t => t.mots.includes(k) && t.mots.some(m => connus.has(m))))) return false; return !q || P.normal(e.e + " " + e.fr).includes(P.normal(q)); }; const uniq = l => l.filter(k => { const c = N.lex[k].e + N.lex[k].fr; return !s.has(c) && s.add(c); }), tri = l => uniq(l.filter(ok)).sort((a, b) => N.lex[a].e.localeCompare(N.lex[b].e, "fr", { sensitivity: "base" }));
      const bl = az || q ? [["", tri(Object.keys(N.lex))]] : N.themes.map(t => [t.titre, tri(t.mots)]); const r = bl.filter(x => x[1].length); P.poser(z, r.length ? r.map(([t, l]) => t ? h("details", { open: false }, h("summary", { style: { cursor: "pointer", padding: ".4rem 0" } }, h("h3", { style: { display: "inline" } }, t), h("span.gris", ` ${P.pl(l.length, "mot")}`)), mots(l)) : mots(l)) : h("p", vus ? "Tu n'as pas encore travaillé de mots. Commence par le vocabulaire du jour." : "Aucun mot trouvé. Essaie avec moins de lettres.")); };
    d(); return E.cadre("lexique", h("main.pile.g", h("div.fil.entre", h("h1", "Lexique"), h("a.btn.or", { href: "#/a/vocab" }, "Apprendre dix mots")), h("div.rang", h("label", { style: { flex: "1 1 16rem" } }, h("span.cache", "Chercher un mot latin ou français"), h("input", { type: "search", placeholder: "Chercher : deus, guerre…", oninput: e => { q = e.target.value; d(); } })), h("label.coche", h("input", { type: "checkbox", onchange: e => { az = e.target.checked; d(); } }), "De A à Z"), h("label.coche", h("input", { type: "checkbox", onchange: e => { vus = e.target.checked; d(); } }), "Mes mots")), z));
  };

  E.progres = () => {
    const X = E.contexte(), p = X.prog, vis = P.visibles(X.niv, X.visib), [t, f] = tess(vis, p), m = P.motsDuJour(X.niv, X.visib, p), utiles = Object.keys(X.niv.pts).filter(k => p.pts[k] || vis.some(a => a.type === "boule" && a.etapes.some(e => e.p.includes(k))));
    const j7 = p.jours.filter(j => j > P.jourPlus(P.jour(), -7)).length, fr = P.fragiles(p, utiles), trad = Object.entries(p.trad);
    return E.cadre("progres", h("main.pile.g", h("div.deux", { style: { "align-items": "center" } }, h("div.pile", h("h1", "Mes progrès"), h("p", !f ? "Termine une première phrase pour poser ta première tesselle." : fr.length ? `Continue sur : ${X.niv.pts[fr[0]].toLowerCase()}. ${X.niv.tips[fr[0]]}` : f === t ? "Ta boule de neige est complète, bravo !" : "Beau travail, ta boule de neige grossit."), h("div.chiffres", h("div", h("b", vis.filter(a => P.termine(a, p)).length), "activités terminées"), h("div", h("b", m.sus), `mots sus sur ${m.total}`), h("div", h("b", j7), j7 > 1 ? "jours actifs cette semaine" : "jour actif cette semaine"))), h("div", { style: { color: "var(--nuit)", "max-width": "17rem", margin: "auto", width: "100%" } }, P.boule(t, f, { clair: 1 }))),
      h("section", h("h2", "Ce que je sais repérer"), h("ul.pts", utiles.map(k => { const [r, e] = p.pts[k] || [0, 0], n = P.etoiles(r); return h("li", h("span", X.niv.pts[k]), h("span.et", { "aria-label": `${P.pl(n, "étoile")} sur 3` }, h("b", "★".repeat(n)), "★".repeat(3 - n)), h("div.jauge", { title: e ? `${r} réussites sur ${e}` : "Pas encore travaillé" }, h("i", { style: { width: e ? r / e * 100 + "%" : 0 } }))); }))),
      trad.length ? h("section.pile", h("h2", "Mes traductions"), trad.map(([k, v]) => { const [id, i] = k.split("/"), a = X.niv.acts[id]; return a && a.phrases && a.phrases[i] ? h("div.vers", h("p.lat", { lang: "la" }, P.phraseNue(a.phrases[i][0])), h("p", v.t)) : null; })) : null));
  };

  E.activite = id => {
    const X = E.contexte(); let act = X.niv.acts[id]; const vis = P.visibles(X.niv, X.visib);
    if (id === "vocab") act = { id, type: "vocab", titre: "Vocabulaire du jour" }; else if (id === "inverse") act = { id, type: "inverse" }; else if (id.startsWith("eclair:")) { const f = vis.find(a => a.id === id.slice(7)); act = f && { id, type: "eclair", fiche: f }; } else if (!vis.some(a => a.id === id)) act = null;
    if (!act) return E.cadre(null, h("main.pile", h("h1", "Cette activité n'est pas disponible"), h("p", "Ton professeur ne l'a pas encore ouverte."), h("div", h("a.btn", { href: "#/" }, "Retour au parcours"))));
    const zone = h("div"), pl = vis.findIndex(a => a.id === id), suiv = pl >= 0 ? vis[pl + 1] : null, sc = pl >= 0 ? vis[pl].sc : null; const avant = tess(vis, X.prog)[1];
    const Y = { ...X, prog: X.prog, fin(s, t, o = {}) { const [T, F] = tess(vis, X.prog), g = Math.max(0, F - avant);
      P.poser(o.zone || zone, h("div.fin", P.boule(T, F, { clair: 1, neuves: g }), h("h2", o.titre || "Terminé !"), t > 1 && !o.mots ? h("p.enonce", `${s} sur ${t}`) : null, h("p", g ? `${P.pl(g, "tesselle")} de plus dans ta mosaïque.` : s / t < .7 ? "Recommence quand tu veux : seul ton meilleur score compte." : "Ta mosaïque garde ton meilleur score."),
        h("div.rang", { style: { "justify-content": "center" } }, o.extra, suiv ? h("a.btn" + (o.extra ? ".sec" : ".or"), { href: "#/a/" + suiv.id }, `Suivant : ${suiv.titre}`) : null, h("button.btn.sec", { onclick: () => P.afficher() }, "Recommencer"), h("a.btn.sec", { href: "#/" }, "Mon parcours")))); scrollTo(0, 0); } };
    setTimeout(() => P.activites[act.type](zone, act, Y));
    return E.cadre(null, h("main.etroit", h("div.fil", h("a.lien", { href: pl >= 0 ? "#/" : "#/exercer" }, sc ? `${sc.num} : ${sc.titre}` : "S'entraîner")), zone));
  };
})();
