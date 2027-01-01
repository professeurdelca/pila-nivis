/* Le parcours : quelles activités dans quelle séance.
   Identifiants : <niveau>-ch1 = 1re « boule de neige » du niveau, <niveau>-tx1 = 1er texte,
   <niveau>-gr-xxx = fiche de grammaire, <niveau>-rev-xxx-quiz / -trous / -cartes / -ordre = révisions. */
PILA.parcours["5e"] = [
  { id: "5e-sq1", titre: "Dei et homines", sous: "Les dieux et les hommes à Rome", seances: [
    { id: "5e-s1", num: "Séance 1", titre: "Généalogie des dieux", activites: ["5e-tx1", "5e-gr-ablatif", "5e-ch3"] },
    { id: "5e-s2", num: "Séance 2", titre: "Qui est qui sur l'Olympe ?", activites: ["5e-tx2", "5e-cartes-dieux", "5e-quiz-olympe"] },
    { id: "5e-s3", num: "Séance 3", titre: "In caelo et in terra", activites: ["5e-tx3", "5e-ch1", "5e-ch2", "5e-gr-sujet-cod", "5e-gr-sum"] },
    { id: "5e-s4", num: "Séance 4", titre: "Ludi, des jeux pour les dieux", activites: ["5e-tx4", "5e-ch4", "5e-tx5", "5e-ch-songe", "5e-trous-jeux"] },
    { id: "5e-s5", num: "Séance 5", titre: "Quis sum ? Vers l'Olympegram", activites: ["5e-tx-quis"] }
  ] }
];
PILA.parcours["4e"] = [
  { id: "4e-sq1", titre: "De Troie au Latium", sous: "Le voyage d'Énée", seances: [
    { id: "4e-s1", num: "Séance 1", titre: "Les causes de la guerre de Troie", activites: ["4e-tx1", "4e-ch2"] },
    { id: "4e-s2", num: "Séance 2", titre: "Qu'est-ce qu'un héros ?", activites: ["4e-tx2"] },
    { id: "4e-s3", num: "Séance 3", titre: "Énée, traître à sa patrie ?", activites: ["4e-tx3"] },
    { id: "4e-sg", num: "Grammaire", titre: "La 2e déclinaison", activites: ["4e-tx4", "4e-gr-decl2"] },
    { id: "4e-s4", num: "Séance 4", titre: "Quitter Troie", activites: ["4e-tx5", "4e-ch1"] },
    { id: "4e-s5", num: "Séance 5", titre: "De l'errance à l'accueil", activites: ["4e-tx6", "4e-ch3", "4e-ch4", "4e-gr-present"] },
    { id: "4e-s6", num: "Séance 6", titre: "Ad Italiam", activites: ["4e-rev-ad-italiam-cartes", "4e-rev-ad-italiam-trous", "4e-rev-ad-italiam-quiz"] },
    { id: "4e-s7", num: "Bilan", titre: "Les sept escales d'Énée", activites: ["4e-rev-ex-troia-ad-italiam-cartes", "4e-rev-ex-troia-ad-italiam-trous", "4e-rev-ex-troia-ad-italiam-ordre", "4e-rev-ex-troia-ad-italiam-quiz"] }
  ] },
  { id: "4e-sq2", titre: "De la louve à la République", sous: "En lien avec De Romae originibus", seances: [
    { id: "4e-r1", num: "Séance 1", titre: "Nunc Roma sum", activites: ["4e-ch-latium", "4e-quiz-latium"] },
    { id: "4e-r2", num: "Séance 2", titre: "Lupa et gemelli", activites: ["4e-tx-lupa", "4e-ch-lupa", "4e-ch-passif"] },
    { id: "4e-r3", num: "Séance 3", titre: "Fonder une ville", activites: ["4e-tx-condita", "4e-ch-sulcus", "4e-quiz-condita"] },
    { id: "4e-rg1", num: "Grammaire 1", titre: "1re déclinaison, esse et possum", activites: ["4e-gr-decl1", "4e-gr-esse"] },
    { id: "4e-r4", num: "Séance 4", titre: "Les Sabines", activites: ["4e-ch-sabinae"] },
    { id: "4e-r5", num: "Séances 5 et 6", titre: "Septem reges", activites: ["4e-cartes-rois", "4e-ordre-rois", "4e-quiz-rois", "4e-cartes-mots"] },
    { id: "4e-rg2", num: "Grammaire 2", titre: "La 3e déclinaison", activites: ["4e-gr-decl3"] },
    { id: "4e-r7", num: "Séance 7", titre: "Nunc Roma libera est", activites: ["4e-ch-brutus", "4e-trous-libera"] }
  ] }
];
PILA.parcours["3e"] = [
  { id: "3e-sq1", titre: "Un Empire, des dieux, un Dieu", sous: "Les religions du monde romain", seances: [
    { id: "3e-s0", num: "Introduction", titre: "Fonder Rome, c'est fonder ses cultes", activites: ["3e-ch3"] },
    { id: "3e-s1", num: "Séance 1", titre: "Dii domi, des dieux au quotidien", activites: ["3e-ch2", "3e-gr-decl3"] },
    { id: "3e-s2", num: "Séance 2", titre: "Dies deorum, une cité au rythme des dieux", activites: ["3e-tx1", "3e-ch1", "3e-ch4", "3e-quiz-cite", "3e-gr-present"] },
    { id: "3e-s3", num: "Séance 3", titre: "Des dieux venus d'ailleurs", activites: ["3e-rev-dieux-ailleurs-cartes", "3e-rev-dieux-ailleurs-trous", "3e-rev-dieux-ailleurs-quiz"] },
    { id: "3e-s4", num: "Séance 4", titre: "Christianos ad leonem !", activites: ["3e-tx-pline", "3e-ch-carmen", "3e-cartes-chretiens", "3e-ordre-chretiens", "3e-quiz-chretiens"] }
  ] }
];
