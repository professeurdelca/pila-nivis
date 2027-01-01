# Pila nivis

Site d'entraînement au latin pour le collège (5e, 4e, 3e). Le latin fait boule de neige : à chaque mot compris, la phrase grossit.

## Ouvrir le site

Double-cliquez sur `index.html`. Il n'y a rien à installer. Gardez toujours le même navigateur (Chrome, Edge ou Firefox) : c'est lui qui conserve les données.

- Côté élève : un code, ou les boutons « Élève de 5e / 4e / 3e » pour essayer.
- Côté professeur : `index.html#/prof`, ou le bouton « Espace professeur ».

## Ce que contient le dossier

| Dossier | Rôle |
| --- | --- |
| `contenus/` | Les textes, phrases, quiz et fiches. `parcours.js` range les activités dans les séances. |
| `js/` | Le fonctionnement du site. `stockage.js` décide où vivent les données. |
| `css/`, `polices/` | L'apparence. Les polices sont hébergées ici : aucune donnée ne part chez Google. |
| `tests/` | `node tests/tests.js` contrôle les règles et tous les contenus. |

## Version locale ou en ligne

- **Locale**, tant que `js/reglages.js` est vide : codes, progrès et contenus restent dans le navigateur de l'ordinateur, et l'espace professeur n'a pas de mot de passe.
- **En ligne**, quand l'adresse Cloudflare y est écrite : chaque élève retrouve ses progrès sur tous ses appareils, et l'espace professeur demande un mot de passe.

La marche à suivre est dans `MISE-EN-LIGNE.md`. Le programme à installer chez Cloudflare est `serveur/worker.js`.

Ne déposez jamais dans le dépôt une sauvegarde (`pila-nivis-sauvegarde-….json`) ni la liste des codes.
