/* Aiguillage des pages, à partir de l'adresse après « # ». */
(function () {
  const P = globalThis.PILA, E = P.eleve, F = P.prof; const app = document.getElementById("app");
  P.afficher = () => {
    const [a, b, c, d] = decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/"); let vue;
    document.querySelectorAll("dialog").forEach(x => x.close());
    if (a === "prof") { const pages = { suivi: F.suivi, travail: F.travail, contenus: F.contenus, groupes: F.groupes, sauvegarde: F.sauvegarde }; if (!P.stock.local && !P.stock.profPret) vue = F.connexion(); else { E.apercu(null); vue = b === "eleve" ? F.eleve(c) : b === "nouveau" && P.NIVEAUX.includes(c) ? F.nouveau(c) : b === "modifier" && P.NIVEAUX.includes(c) ? F.modifier(c, d) : (pages[b] || F.suivi)(); } }
    else if (P.stock.panne && !E.contexte()) vue = E.panne(); else if (!E.contexte()) vue = E.connexion(); else vue = a === "a" ? E.activite(b) : a === "exercer" ? E.exercer() : a === "lexique" ? E.lexique() : a === "progres" ? E.progres() : E.parcours();
    P.poser(app, vue); P.stock.signal(); const t = app.querySelector("h1,h2"); document.title = (t ? t.textContent + " | " : "") + "Pila nivis";
  };
  addEventListener("hashchange", () => { P.afficher(); scrollTo(0, 0); });
  P.appliquerAffichage(); P.poser(app, P.h("p", { style: { padding: "3rem", "text-align": "center" } }, "Chargement…"));
  P.stock.ouvrir().then(() => { P.appliquerAffichage(); P.afficher(); });
})();
