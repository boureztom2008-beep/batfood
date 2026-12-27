// Page des restos partenaires.
import { creer, t } from "./commun.js";
import { lireRestos } from "./data.js";
import { creerResto } from "./resto.js";

const zone = document.querySelector("#restos");
try {
  const restos = await lireRestos();
  zone.replaceChildren(...restos.map(creerResto));
} catch {
  zone.replaceChildren(creer("p", "note large", t("erreur.chargement")));
}
