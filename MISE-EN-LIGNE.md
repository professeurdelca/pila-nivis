# Mettre Pila nivis en ligne

Le site va sur GitHub, les progrès des élèves chez Cloudflare. Les deux sont gratuits. Comptez une petite heure, en une ou plusieurs fois. Tant que l'étape 4 n'est pas faite, rien ne change pour vous ni pour vos élèves.

Les menus de GitHub et de Cloudflare sont en anglais et peuvent changer un peu : en cas de doute, envoyez une capture à Claude.

## 1. Mettre le site sur GitHub

1. Créez un compte sur https://github.com. Choisissez un nom de compte neutre : il apparaîtra dans l'adresse du site.
2. En haut à droite, **+**, puis **New repository**. Nom : `pila-nivis`. Visibilité : **Public** (obligatoire avec un compte gratuit). Cliquez sur **Create repository**.
3. Sur la page du dépôt, **uploading an existing file**. Faites glisser le contenu du dossier « pila nivis », **sauf** tous les fichiers `pila-nivis-sauvegarde-….json` : ils contiennent les codes de vos élèves.
4. **Commit changes**.
5. **Settings**, puis **Pages**. Source : **Deploy from a branch**. Branche : **main**, dossier **/ (root)**. **Save**.
6. Après quelques minutes, le site s'ouvre à l'adresse `https://VOTRE-COMPTE.github.io/pila-nivis/`.

## 2. Créer la base et le programme chez Cloudflare

Claude peut faire les points 2 à 4 à votre place si vous reliez votre compte Cloudflare à la conversation. Le mot de passe (point 5) reste toujours à vous.

1. Créez un compte gratuit sur https://dash.cloudflare.com.
2. **La base.** Menu **Storage & Databases**, puis **D1 SQL Database**, puis **Create Database**. Nom : `pila-nivis`. Dans **Data location**, choisissez **Specify jurisdiction**, puis **European Union**. Ce choix ne pourra plus être changé. **Create**. Il n'y a aucune table à créer.
3. **Le programme.** Menu **Workers & Pages**, **Create application**, modèle **Hello World**. Nom : `pila-nivis`. **Deploy**. Puis **Edit code** : effacez tout, collez le contenu du fichier `serveur/worker.js`, et **Deploy**.
4. **Les liaisons.** Dans le programme, onglet **Bindings**, **Add binding**, **D1 database**. Nom de variable : `DB`. Base : `pila-nivis`. Puis dans **Settings**, **Variables and Secrets**, ajoutez une variable de type **Text** nommée `SITES`, avec la valeur `https://VOTRE-COMPTE.github.io` (sans rien après).
5. **Votre mot de passe.** Au même endroit, ajoutez une variable de type **Secret** nommée `MOT_DE_PASSE`. Au moins 12 caractères ; quatre ou cinq mots sans rapport entre eux conviennent très bien. Ne l'écrivez ni dans un fichier du site, ni dans une conversation.
6. Notez l'adresse du programme, du type `https://pila-nivis.VOTRE-NOM.workers.dev`.

## 3. Relier les deux

Dans le fichier `js/reglages.js`, écrivez cette adresse entre les guillemets :

    PILA.serveur = "https://pila-nivis.VOTRE-NOM.workers.dev";

Puis renvoyez ce fichier sur GitHub : ouvrez le dossier `js` du dépôt, **Add file**, **Upload files**.

Pour continuer à travailler en local sur votre ordinateur, laissez les guillemets vides dans la copie de votre dossier.

## 4. Vérifier, puis basculer

1. Ouvrez `https://VOTRE-COMPTE.github.io/pila-nivis/essai-reseau.html` chez vous, **puis au collège**. Les deux lignes doivent être vertes.
2. Dans votre site **local**, page Sauvegarde, téléchargez une sauvegarde.
3. Dans le site **en ligne**, ouvrez l'espace professeur, page Sauvegarde, et **Ajoutez** ce fichier : vos contenus et réglages sont repris.
4. Le jour de la bascule, demandez à Claude un fichier à jour des progrès de l'ancien site, et **Ajoutez**-le de la même façon.
5. Essayez avec un code d'élève, puis donnez la nouvelle adresse. Les codes ne changent pas.
6. Attendez une ou deux semaines avant de fermer Lovable.

## Bon à savoir

- **Données des élèves.** La base contient des codes, des groupes et des résultats, sans nom. Comme vous savez à qui correspond chaque code, ce sont tout de même des données personnelles : prévenez votre chef d'établissement. En fin d'année, supprimez les groupes.
- **Traductions.** Dites aux élèves de ne pas écrire leur nom dans leurs traductions.
- **Mot de passe perdu ou connu de quelqu'un.** Remplacez `MOT_DE_PASSE` chez Cloudflare. Toutes les connexions ouvertes sont fermées ; les élèves entrent à nouveau leur code.
- **Erreur ou suppression par mégarde.** Cloudflare permet de remonter la base jusqu'à 7 jours en arrière (**Time Travel**). Gardez aussi vos propres sauvegardes.
- **Trop d'essais.** Après 40 codes faux en dix minutes, le réseau concerné attend la fin des dix minutes. Après 8 mots de passe faux, c'est un quart d'heure.
