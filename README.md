# Bat'Food, site de test (v1)

Livraison de repas groupée par bâtiment, pour les étudiants de Reims.

## Lancer le site

Depuis ce dossier :

    python3 -m http.server 5180

Puis ouvrir http://localhost:5180. Ouvrir `index.html` d'un double-clic ne marche pas : le navigateur bloque les modules JavaScript sans serveur.

## S'y retrouver

- `index.html` : page d'accueil
- `css/style.css` : couleurs (en haut du fichier) et mise en page
- `js/config.js` : les règles, comme le seuil de 30 inscrits
- `js/data.js` : les données, fausses pour l'instant
- `js/accueil.js` : carte, liste, boutons « Rejoindre » et « Partager »
- `js/batiment.js` : petites règles communes (débloqué ou non, places qui manquent)
- `inscription.html` et `js/inscription.js` : inscription de test, rien n'est envoyé

## Étapes

- [x] 1. Carte et compteurs, avec de fausses données
- [ ] 2. Supabase et inscription
- [ ] 3. Admin : bâtiments et restos
- [ ] 4. Vote de la semaine
- [ ] 5. Resto de la semaine et commande
- [ ] 6. Admin : commandes du soir, statistiques, export CSV
- [ ] 7. Sécurité, mobile, mentions légales
