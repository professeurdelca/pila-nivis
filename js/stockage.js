/* Version locale : les données vivent dans ce navigateur. js/enligne.js prend le relais quand PILA.serveur est renseigné.
   Le reste du site ne connaît que PILA.stock. */
(function () {
  const P = globalThis.PILA, CLE = "pila-nivis:base", SES = "pila-nivis:session", AFF = "pila-nivis:affichage";
  const vide = () => ({ v: 2, eleves: {}, travaux: [], visib: {}, perso: {} });
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const S = P.stock = {
    local: true, base: vide(),
    async ouvrir() { S.base = { ...vide(), ...lire(CLE, {}) }; S.publies(); P.oublier(); },
    async enregistrer() { P.oublier(); const ok = ecrire(CLE, S.base); if (!ok) throw new Error("stockage"); },
    /* Réglages et contenus du professeur livrés avec le site (contenus/publication.js). */
    publies() { const pub = P.publication; if (!pub) return; S.base.visib = { ...pub.visib, ...S.base.visib }; for (const n of P.NIVEAUX) { const a = (pub.perso || {})[n], b = S.base.perso[n]; if (a) S.base.perso[n] = { lex: { ...a.lex, ...(b || {}).lex }, sequences: [...(a.sequences || []), ...((b || {}).sequences || []).filter(x => !(a.sequences || []).some(y => y.id === x.id))], seances: [...(a.seances || []), ...((b || {}).seances || []).filter(x => !(a.seances || []).some(y => y.id === x.id))], activites: { ...a.activites, ...(b || {}).activites } }; } },
    /* Avant d'écrire une progression, on relit la base : un autre onglet a pu la modifier. */
    async progression(code, prog) { const b = { ...vide(), ...lire(CLE, {}) }; if (!b.eleves[code]) return; b.eleves[code].prog = prog; b.eleves[code].vu = new Date().toISOString(); S.base.eleves[code] = b.eleves[code]; if (!ecrire(CLE, b)) throw new Error("stockage"); },
    perso(n) { return S.base.perso[n] = S.base.perso[n] || { lex: {}, seances: [], activites: {} }; },
    niveau(n) { return P.niveau(n, S.base.perso); },
    get session() { return lire(SES, null); }, set session(v) { ecrire(SES, v); },
    get affichage() { return lire(AFF, {}); }, set affichage(v) { ecrire(AFF, v); },
    async entrer(code) { if (!S.base.eleves[code]) throw new Error("code"); S.session = code; }, async sortir() { S.session = null; return true; }, signal() { },
    message: () => "Ce code n'existe pas. Vérifie-le avec ton professeur.",
    exporter() { return JSON.stringify(S.base, null, 1); },
    verifier(txt) { const o = JSON.parse(txt); if (!o || o.v !== 2 || !o.eleves || typeof o.eleves !== "object" || !Array.isArray(o.travaux)) throw new Error("format"); return o; },
    /* Ajoute élèves et progrès sans rien effacer ; peut être refait autant de fois que voulu. */
    async ajouter(txt) {
      const o = S.verifier(txt); let neufs = 0, maj = 0; const avant = structuredClone(S.base.eleves);
      for (const [c, e] of Object.entries(o.eleves)) { const x = S.base.eleves[c]; if (!x) { S.base.eleves[c] = e; neufs++; } else if (x.niveau === e.niveau) { if (e.prog) x.prog = P.reunir(x.prog, e.prog); if (e.vu && (!x.vu || new Date(e.vu) > new Date(x.vu))) x.vu = e.vu; maj++; } }
      try { await S.enregistrer(); } catch (err) { S.base.eleves = avant; throw err; } return { neufs, maj };
    },
    async importer(txt) { const o = S.verifier(txt); S.base = { ...vide(), ...o }; await S.enregistrer(); }
  };
  addEventListener("storage", e => { if (S.local && e.key === CLE) { S.base = { ...vide(), ...lire(CLE, {}) }; S.publies(); P.oublier(); } });
})();
