# Bat'Food, site de test (v1)

Livraison de repas groupée par bâtiment, pour les étudiants de Reims.

## Lancer le site

Depuis ce dossier :

    python3 -m http.server 5180

Puis ouvrir http://localhost:5180. Ouvrir `index.html` d'un double-clic ne marche pas : le navigateur bloque les modules JavaScript sans serveur.

## S'y retrouver

Une page = un fichier HTML et un fichier JavaScript du même nom (`index.html` va avec `js/accueil.js`).

- `index.html` : la rue, la carte et la liste des bâtiments
- `inscription.html` : rejoindre un bâtiment
- `restos.html` : les restos partenaires
- `vote.html` : le vote de la semaine, pour les bâtiments débloqués
- `proposer.html` : les bâtiments proposés et « J'y habite aussi »
- `parrainage.html` : le code, le lien et les livraisons offertes de la personne
- `conditions.html` : les règles du parrainage (pas de JavaScript à elle)

Les fichiers communs :

- `css/style.css` : couleurs et polices (en haut du fichier), mise en page
- `js/config.js` : les règles, comme les seuils de 30 inscrits et de 10 personnes
- `js/textes.js` : les textes en français et en anglais
- `js/data.js` : les données, fausses pour l'instant
- `js/commun.js` : la langue et les petites fonctions partagées
- `js/batiment.js` et `js/resto.js` : ce qui sert à plusieurs pages

L'en-tête et le menu sont copiés dans chaque page HTML : un changement est à faire dans les sept.

## Version de test

Le parrainage n'est pas actif : les compteurs sont des exemples, et aucune récompense n'est calculée. Il faudra une base, des comptes vérifiés par SMS et la page de commande.

Rien n'est envoyé. Ce qu'une personne fait (rejoindre, voter, proposer) reste dans son navigateur et les autres ne le voient pas.

## Étapes

- [x] 1. Carte et compteurs, avec de fausses données
- [ ] 2. Supabase et inscription
- [ ] 3. Admin : bâtiments et restos
- [ ] 4. Vote de la semaine
- [ ] 5. Resto de la semaine et commande
- [ ] 6. Admin : commandes du soir, statistiques, export CSV
- [ ] 7. Sécurité, mobile, mentions légales
