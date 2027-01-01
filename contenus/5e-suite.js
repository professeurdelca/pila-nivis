/* Nouveaux contenus de 5e. « aValider: true » : invisibles pour les élèves tant que le professeur ne les a pas publiés. */
PILA.suite["5e"] = {
  lex: {
    habito: { e: "habito, as, are", fr: "habiter" },
    silva: { d: "a", st: "silv", e: "silva, ae, f.", fr: "la forêt" },
    unda: { d: "a", st: "und", e: "unda, ae, f.", fr: "l'onde, le flot" },
    equus: { d: "us", st: "equ", e: "equus, i, m.", fr: "le cheval" },
    nauta: { d: "a", st: "naut", e: "nauta, ae, m.", fr: "le marin" },
    oro: { e: "oro, as, are", fr: "prier" },
    sagitta: { d: "a", st: "sagitt", e: "sagitta, ae, f.", fr: "la flèche" },
    porto: { e: "porto, as, are", fr: "porter" },
    cervus: { d: "us", st: "cerv", e: "cervus, i, m.", fr: "le cerf" },
    amo: { e: "amo, as, are", fr: "aimer" },
    frater: { e: "frater, fratris, m.", fr: "le frère" },
    meus: { e: "meus, a, um", fr: "mon, ma, mes" },
    quis: { e: "quis ? quid ?", fr: "qui ? quoi ?" }
  },
  lexThemes: [
    { titre: "Je suis un dieu : les mots de l'Olympegram", mots: ["habito", "silva", "unda", "equus", "nauta", "oro", "sagitta", "porto", "cervus", "amo", "frater", "meus", "quis"] }
  ],
  activites: [
    { id: "5e-tx-quis", type: "texte", aValider: true, titre: "Quis sum ?", source: "Devinettes écrites pour préparer l'Olympegram", phrases: [
      ["Deus{deus|ns|ATT} sum{sum|1s|V} et{et|conj|-} in{in|prep+abl|L} mari{mare|bs|L} habito{habito|1s|V}.", "Je suis un dieu et j'habite dans la mer."],
      ["Undas{unda|ap|COD} et{et|conj|-} equos{equus|ap|COD} rego{rego|1s|V}.", "Je dirige les flots et les chevaux."],
      ["Nautae{nauta|np|S} me{ego|pron.as|COD} orant{oro|3p|V}.", "Les marins me prient."],
      ["Quis{quis|pron.ns|ATT} sum{sum|1s|V} ? Neptunus{neptunus|ns|ATT} sum{sum|1s|V} !", "Qui suis-je ? Je suis Neptune !"],
      ["Dea{dea|ns|ATT} sum{sum|1s|V} et{et|conj|-} in{in|prep+abl|L} silvis{silva|bp|L} habito{habito|1s|V}.", "Je suis une déesse et j'habite dans les forêts."],
      ["Sagittas{sagitta|ap|COD} porto{porto|1s|V} et{et|conj|-} cervos{cervus|ap|COD} amo{amo|1s|V}.", "Je porte des flèches et j'aime les cerfs."],
      ["Apollo{apollo|ns|S} frater{frater|ns|ATT} meus{meus|ns|EP} est{sum|3s|V}.", "Apollon est mon frère."],
      ["Quis{quis|pron.ns|ATT} sum{sum|1s|V} ? Diana{diana|ns|ATT} sum{sum|1s|V} !", "Qui suis-je ? Je suis Diane !"]],
      qt: "À toi !", questions: [["À quelle personne parlent les dieux ?", "À la 1re personne du singulier : sum, habito, rego, porto, amo."], ["Quel est le cas de « silvis » dans in silvis ?", "Ablatif pluriel, après in : le lieu où l'on est."], ["Comment dire « Je suis Vulcain et je fabrique la foudre » ?", "Vulcanus sum et fulmen fabrico."]] },
    { id: "5e-ch-songe", type: "boule", aValider: true, titre: "Le rêve de Titus", sous: "le COI au datif, in + ablatif", etapes: [
      { w: "Titus|S|titus|ns;somnium|COD|somnium|as;narrat|V|narro|3s|narrant,narro", fr: "Titus raconte un rêve.", x: ["Un rêve raconte Titus.", "Titus et le rêve racontent."], p: ["nom", "acc"] },
      { w: "Titus|S|titus|ns;senatoribus|COI|senator|dp|senatores,senatorem;somnium|COD|somnium|as;narrat|V|narro|3s|narrant,narro", fr: "Titus raconte un rêve aux sénateurs.", x: ["Les sénateurs racontent un rêve à Titus.", "Titus raconte le rêve des sénateurs."], p: ["plur"] },
      { w: "Titus|S|titus|ns;senatoribus|COI|senator|dp|senatores,senatorem;somnium|COD|somnium|as;narrat|V|narro|3s|narrant,narro;et|-|et|;Romani|S|romanus|np|Romanus,Romanos;ludos|COD|ludus|ap;parant|V|paro|3p|parat,paro", fr: "Titus raconte un rêve aux sénateurs et les Romains préparent des jeux.", x: ["Titus raconte un rêve aux sénateurs et les jeux préparent les Romains.", "Titus raconte un rêve aux Romains et les sénateurs préparent des jeux."], p: ["plur", "v3"] },
      { w: "Titus|S|titus|ns;senatoribus|COI|senator|dp|senatores,senatorem;somnium|COD|somnium|as;narrat|V|narro|3s|narrant,narro;et|-|et|;Romani|S|romanus|np|Romanus,Romanos;ludos|COD|ludus|ap;in|L|in|prep+abl;circo|L|circus|bs;parant|V|paro|3p|parat,paro", fr: "Titus raconte un rêve aux sénateurs et les Romains préparent des jeux dans le cirque.", x: ["Titus raconte un rêve aux sénateurs dans le cirque et les Romains préparent des jeux.", "Titus raconte un rêve aux sénateurs et le Romain prépare un jeu dans le cirque."], p: ["abl"] }] },
    { id: "5e-cartes-dieux", type: "cartes", aValider: true, titre: "Noms romains, noms grecs", cartes: [
      ["Iuppiter (Jupiter)", "Zeus : dieu du ciel et de la foudre, roi des dieux. Attributs : la foudre, l'aigle, le sceptre."],
      ["Iuno (Junon)", "Héra : reine des dieux, déesse du mariage. Attributs : le paon, le diadème."],
      ["Neptunus (Neptune)", "Poséidon : dieu de la mer. Attribut : le trident."],
      ["Pluto (Pluton)", "Hadès : dieu des Enfers. Attribut : le chien Cerbère."],
      ["Ceres (Cérès)", "Déméter : déesse de l'agriculture. Attributs : l'épi de blé, la faucille."],
      ["Vesta", "Hestia : déesse du foyer. Attribut : le feu sacré."],
      ["Minerva (Minerve)", "Athéna : déesse de la sagesse et de la guerre. Attributs : la chouette, le casque, l'olivier."],
      ["Mars", "Arès : dieu de la guerre. Attributs : le casque, la lance."],
      ["Venus (Vénus)", "Aphrodite : déesse de l'amour et de la beauté. Attributs : la colombe, la coquille."],
      ["Mercurius (Mercure)", "Hermès : messager des dieux, dieu du commerce. Attributs : les sandales ailées, le caducée."],
      ["Apollo (Apollon)", "Apollon : dieu de la lumière et des arts. Attributs : la lyre, le laurier."],
      ["Diana (Diane)", "Artémis : déesse de la chasse. Attributs : l'arc, le croissant de lune, la biche."],
      ["Vulcanus (Vulcain)", "Héphaïstos : dieu du feu et des forgerons. Attributs : le marteau, l'enclume."],
      ["Bacchus", "Dionysos : dieu du vin et de la fête. Attributs : la vigne, le thyrse."]] },
    { id: "5e-quiz-olympe", type: "quiz", aValider: true, titre: "Qui suis-je ?", questions: [
      { question: "« Mari imperat. » De qui parle-t-on ?", choix: ["Neptune", "Pluton", "Mercure", "Bacchus"], reponse: 0, explication: "Neptune commande à la mer." },
      { question: "« Inferis imperat. » De qui parle-t-on ?", choix: ["Pluton", "Neptune", "Mars", "Vulcain"], reponse: 0, explication: "Pluton commande aux Enfers." },
      { question: "Qui est « nuntius aliger », le messager ailé ?", choix: ["Mercure", "Apollon", "Cupidon", "Jupiter"], reponse: 0, explication: "Mercure est l'interprète de Jupiter et des autres dieux." },
      { question: "Qui est « Musarum magister » ?", choix: ["Apollon", "Bacchus", "Mars", "Vulcain"], reponse: 0, explication: "Apollon est le maître des Muses." },
      { question: "Qui est « Jovis conjux » ?", choix: ["Junon", "Vénus", "Vesta", "Diane"], reponse: 0, explication: "Junon est l'épouse de Jupiter." },
      { question: "Quelle déesse garde les foyers ?", choix: ["Vesta", "Cérès", "Minerve", "Junon"], reponse: 0, explication: "Vesta focis custos adest." },
      { question: "À quoi Cérès préside-t-elle ?", choix: ["À l'agriculture", "À la chasse", "À la guerre", "Aux banquets"], reponse: 0, explication: "agriculturae : à l'agriculture. Le mot « céréale » vient de Cérès." },
      { question: "Quel est l'autre nom de Pallas ?", choix: ["Minerve", "Diane", "Vénus", "Junon"], reponse: 0, explication: "Pallas seu Minerva : Pallas ou Minerve." },
      { question: "Quel dieu fabrique les foudres de Jupiter ?", choix: ["Vulcain", "Mars", "Neptune", "Mercure"], reponse: 0, explication: "Vulcain est le dieu forgeron." },
      { question: "« Venatui praeest. » De qui parle-t-on ?", choix: ["Diane", "Cérès", "Vesta", "Vénus"], reponse: 0, explication: "venatus : la chasse. Diane préside à la chasse." }] },
    { id: "5e-trous-jeux", type: "trous", aValider: true, titre: "Des jeux pour les dieux", textes: [
      { titre: "Les ludi", texte: "À Rome, les jeux, en latin [ludi], sont des fêtes [religieuses] célébrées en l'honneur des [dieux]. Un magistrat, l'[édile], les organise. La fête commence par une [procession], appelée pompa. On assiste ensuite à des courses de [chars] au cirque et à des pièces de [théâtre]." },
      { titre: "Le rêve de Titus Latinius", texte: "Avant les jeux, un maître a frappé son [esclave] dans le cirque : le [rite] est gâché. [Jupiter] apparaît en rêve à Titus Latinius : les jeux ne lui ont pas plu. Titus raconte son rêve aux [sénateurs], et les Romains [recommencent] les jeux. Une seule faute oblige à tout refaire." }] },
    { id: "5e-gr-ablatif", type: "grammaire", aValider: true, titre: "Né de qui ? Où ? L'ablatif", rappel: { tables: [
      { titre: "Du nominatif à l'ablatif", colonnes: ["Mot", "Nominatif", "Ablatif"], lignes: [["le ciel", "caelum", "caelo"], ["la terre", "terra", "terra"], ["la mer", "mare", "mari"], ["Jupiter", "Iuppiter", "Iove"], ["Junon", "Iuno", "Iunone"], ["la lumière", "lux", "luce"]] }],
      aRetenir: ["Après ex, l'ablatif dit de qui l'on est né : ex Iove, « de Jupiter ».", "Après in, l'ablatif dit où l'on est : in caelo, « dans le ciel ».", "Attention à terra : l'ablatif s'écrit comme le nominatif. C'est la préposition qui aide."] },
      tableaux: [{ titre: "Du nominatif à l'ablatif", colonnes: ["Mot", "Nominatif", "Ablatif"], lignes: [["le ciel", "caelum", "cael|o"], ["la terre", "terra", "terr|a"], ["la mer", "mare", "mar|i"], ["Jupiter", "Iuppiter", "Iov|e"], ["Junon", "Iuno", "Iunon|e"], ["la lumière", "lux", "luc|e"]] }],
      quiz: [
        { question: "« Ex Iove et Iunone Mars. » Qui est l'enfant ?", choix: ["Mars", "Jupiter", "Junon"], reponse: 0, explication: "Mars est au nominatif ; ses parents sont à l'ablatif après ex." },
        { question: "« Ex Iove et Latona Apollo. » Qui sont les parents ?", choix: ["Jupiter et Latone", "Latone et Apollon", "Jupiter et Apollon"], reponse: 0, explication: "Iove et Latona sont à l'ablatif après ex." },
        { question: "« Ex … et Maia Mercurius. » Quelle forme faut-il pour Jupiter ?", choix: ["Iove", "Iuppiter", "Iovem"], reponse: 0, explication: "Après ex, on met l'ablatif : Iove." },
        { question: "« Iuppiter in … sedet. » Quelle forme faut-il pour le ciel ?", choix: ["caelo", "caelum", "caeli"], reponse: 0, explication: "in + ablatif : in caelo." },
        { question: "« Neptunus in … est. » Quelle forme faut-il pour la mer ?", choix: ["mari", "mare", "maris"], reponse: 0, explication: "in + ablatif : in mari." },
        { question: "Traduis : « Ex Iunone sine patre Vulcanus. »", choix: ["De Junon, sans père, naît Vulcain.", "De Vulcain, sans père, naît Junon.", "Junon et Vulcain sont sans père."], reponse: 0, explication: "Iunone est à l'ablatif après ex : c'est la mère." }] }
  ]
};
