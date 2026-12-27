// Affiche un resto : son dessin, son nom et ses plats phares.
// Utilisé par la page des restos et par la page de vote.
import { creer, langue, t } from "./commun.js";

// 11.5 donne "11,50 €" en français et "€11.50" en anglais.
const formatPrix = new Intl.NumberFormat(langue === "fr" ? "fr-FR" : "en-IE", {
  style: "currency",
  currency: "EUR",
});

export function creerResto(resto) {
  const article = creer("article", "resto");

  const assiette = creer("div", `assiette ${resto.couleur}`);
  const image = creer("img");
  image.src = resto.image;
  image.alt = "";
  image.width = 240;
  image.height = 200;
  assiette.append(image);
  if (resto.nouveau) assiette.append(creer("p", "nouveau", t("resto.nouveau")));

  const plats = creer("ul", "plats");
  for (const plat of resto.plats) {
    const ligne = creer("li");
    ligne.append(
      creer("span", "", plat.nom[langue]),
      creer("span", "prix", formatPrix.format(plat.prix)),
    );
    plats.append(ligne);
  }

  const menu = creer("div", "menu-resto");
  menu.append(creer("h2", "", resto.nom[langue]), creer("p", "", resto.description[langue]), plats);

  article.append(assiette, menu);
  return article;
}
