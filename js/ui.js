/* Petites briques d'affichage. Tout texte passe par textContent : aucun contenu ne peut injecter de code. */
(function () {
  const P = globalThis.PILA;
  const SVG = "http://www.w3.org/2000/svg";
  const h = P.h = (sel, props, ...enf) => {
    if (props instanceof Node || Array.isArray(props) || typeof props === "string" || typeof props === "number") { enf.unshift(props); props = null; }
    const [tag, ...cl] = sel.split("."); const e = document.createElement(tag || "div"); if (cl.length) e.className = cl.join(" ");
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className += " " + v; else if (k === "style") for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b);
      else if (k === "value" || k === "checked" || k === "disabled" || k === "selected" || k === "open") e[k] = v; else e.setAttribute(k, v === true ? "" : v);
    }
    const add = x => { if (x === null || x === undefined || x === false) return; Array.isArray(x) ? x.forEach(add) : e.append(x instanceof Node ? x : document.createTextNode(x)); };
    enf.forEach(add); if (tag === "button" && !e.type.match(/submit/) || (tag === "button" && !(props && props.type))) e.type = "button"; return e;
  };
  const s = (tag, at, ...enf) => { const e = document.createElementNS(SVG, tag); for (const k in at) if (at[k] !== null) e.setAttribute(k, at[k]); enf.forEach(x => e.append(x)); return e; };
  P.poser = (hote, ...enf) => { hote.replaceChildren(); enf.flat(9).forEach(x => x && hote.append(x)); return hote; };

  /* La boule de neige en mosaïque : une tesselle par étape réussie, posée du centre vers le bord.
     Six rayons bleus dessinent un flocon à mesure que la boule grossit. */
  P.boule = (total, fait, o = {}) => {
    total = Math.max(1, total); let comptes;
    if (total <= 5) comptes = [0, total]; /* une seule couronne, en parts */
    else { let R = 1; while (Math.abs(1 + 3 * (R + 1) * (R + 2) - total) < Math.abs(1 + 3 * R * (R + 1) - total)) R++; const som = R * (R + 1) / 2; let fais = 0; comptes = [1]; for (let i = 1, cum = 0; i <= R; i++) { cum += i; const c = Math.round((total - 1) * cum / som) - fais; fais += c; comptes.push(c); } }
    const R = comptes.length - 1, U = 100 / (2 * R + (comptes[0] ? 1 : 0)), g = s("svg", { viewBox: "-51 -51 102 102", class: "boule" + (o.classe ? " " + o.classe : ""), role: "img", "aria-label": o.label || `${fait} tesselles posées sur ${total}` });
    const blancs = o.clair ? ["#cfe2f2", "#bcd6ec", "#dbe9f5", "#c5dcef"] : ["#ffffff", "#eef5fb", "#dfecf7", "#f6fafd"]; let n = 0;
    comptes.forEach((c, i) => { const dec = comptes[0] ? .5 : 0, r0 = i ? (i - 1 + dec) * U : 0, r1 = (i + dec) * U || U / 2; for (let k = 0; k < c; k++) {
      const pose = n < fait, a0 = (k - .5) / c * 2 * Math.PI - Math.PI / 2, a1 = (k + .5) / c * 2 * Math.PI - Math.PI / 2, m = .55 / Math.max(r1, 1), axe = i === 0 || (c >= 6 && Math.min(...[0, 1, 2, 3, 4, 5].map(x => Math.abs(k - x * c / 6))) < .5);
      const bruit = ((n * 7919) % 13) / 13; let t;
      if (!i || c === 1) t = s("circle", { r: r1 - .5 }); else { const pt = (r, a) => (r * Math.cos(a)).toFixed(2) + " " + (r * Math.sin(a)).toFixed(2), m0 = r0 ? .55 / r0 : 0, gr = a1 - a0 > Math.PI + .1 ? 1 : 0, ri = r0 ? r0 + .5 : 0; t = s("path", { d: `M${pt(ri, a0 + m0)}L${pt(r1 - .5, a0 + m)}A${r1 - .5} ${r1 - .5} 0 ${gr} 1 ${pt(r1 - .5, a1 - m)}L${pt(ri, a1 - m0)}${ri ? `A${ri} ${ri} 0 ${gr} 0 ${pt(ri, a0 + m0)}` : ""}Z` }); }
      t.setAttribute("fill", pose ? (axe ? "#5b9bd5" : blancs[Math.floor(bruit * 4)]) : "currentColor"); if (!pose) t.setAttribute("fill-opacity", ".13"); if (pose && o.neuves && n >= fait - o.neuves) { t.setAttribute("class", "neuve"); t.style.animationDelay = (n - fait + o.neuves) * 60 + "ms"; } g.append(t); n++; } });
    return g;
  };
  const I = { boule: "M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5", texte: "M6 4h12v16H6zM9 8h6M9 12h6M9 16h4", grammaire: "M4 5h16v14H4zM4 10h16M10 5v14", quiz: "M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 17.6v.2", trous: "M4 8h5M13 8h7M4 14h9M17 14h3M9 10h4M13 16h4", cartes: "M4 7h11v12H4zM9 7V4h11v12h-5", ordre: "M8 5v14M5 16l3 3 3-3M16 19V5M13 8l3-3 3 3", vocab: "M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10", inverse: "M4 8h14l-3-3M20 16H6l3 3", route: "M4 19c6 0 4-7 9-7s3-7 7-7", progres: "M5 20V11M12 20V5M19 20v-6", ok: "M5 12.5l4.5 4.5L19 7.5", aa: "M3 18l5-12 5 12M4.7 14h6.6M15 18v-7M15 14.5a2.7 2.7 0 1 1 5.4 0 2.7 2.7 0 1 1-5.4 0M20.4 11v7" };
  P.icone = n => { const e = s("svg", { viewBox: "0 0 24 24", class: "ico", "aria-hidden": "true" }, s("path", { d: I[n] || I.quiz })); return e; };
  P.NOMS = { boule: "Boule de neige", texte: "Texte", grammaire: "Grammaire", quiz: "Quiz", trous: "Texte à trous", cartes: "Cartes à retourner", ordre: "Remettre dans l'ordre", vocab: "Vocabulaire", inverse: "Du français au latin", eclair: "Formes éclair" };

  let minuteur; P.dire = (t, mal) => { let z = document.getElementById("message"); if (!z) document.body.append(z = h("div", { id: "message", role: "status" })); z.textContent = t; z.className = "la" + (mal ? " mal" : ""); clearTimeout(minuteur); minuteur = setTimeout(() => z.className = "", 3500); };
  P.demander = (titre, corps, actions) => new Promise(ok => {
    const d = h("dialog", { "aria-labelledby": "dlg-t" }, h("h2", { id: "dlg-t" }, titre), typeof corps === "string" ? h("p", corps) : corps,
      h("div.rang", actions.map(([t, v, c]) => h("button.btn" + (c ? "." + c : ""), { onclick: () => { d.close(); ok(v); } }, t))));
    d.addEventListener("close", () => { d.remove(); ok(null); }); document.body.append(d); d.showModal();
  });
  P.telecharger = (nom, txt, type = "application/json") => { const u = URL.createObjectURL(new Blob([txt], { type })), a = h("a", { href: u, download: nom }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
  P.dateFr = j => j ? new Date(j.length > 10 ? j : j + "T12:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }) : "";
  P.pl = (n, un, des) => `${n} ${n > 1 ? des || un + "s" : un}`;

  /* Réglages de lecture, valables pour l'appareil. */
  P.appliquerAffichage = () => { const a = P.stock.affichage, r = document.documentElement; r.dataset.police = a.police || "lisible"; r.dataset.taille = a.taille || "1"; r.dataset.espace = a.espace ? "1" : "0"; };
  P.reglerAffichage = () => {
    const a = P.stock.affichage, maj = (k, v) => { a[k] = v; P.stock.affichage = a; P.appliquerAffichage(); };
    const choix = (nom, k, def, l) => h("fieldset", h("legend", nom), h("div.rang", l.map(([v, t]) => h("label.puce-radio", h("input", { type: "radio", name: k, checked: (a[k] || def) === v, onchange: () => maj(k, v) }), h("span", { "data-apercu": k === "police" ? v : null }, t)))));
    P.demander("Affichage", h("div.pile", choix("Police", "police", "lisible", [["lisible", "Lisible"], ["comic", "Comic"], ["dys", "OpenDyslexic"]]), choix("Taille du texte", "taille", "1", [["1", "Normale"], ["2", "Grande"], ["3", "Très grande"]]), h("label.coche", h("input", { type: "checkbox", checked: !!a.espace, onchange: e => maj("espace", e.target.checked) }), "Espacer les lettres et les lignes")), [["Fermer", 1]]);
  };
})();
