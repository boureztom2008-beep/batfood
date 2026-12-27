// Page de vote : réservée aux personnes dont le bâtiment est débloqué.
import { estDebloque, phraseManquants } from "./batiment.js";
import { afficherMessage, creer, creerBouton, langue, t } from "./commun.js";
import { lireBatiments, lireVote, voter } from "./data.js";
import { creerResto } from "./resto.js";

const zoneStatut = document.querySelector("#statut");
const zoneRestos = document.querySelector("#restos");

async function choisir(restoId) {
  try {
    await voter(restoId);
    await afficher();
    if (restoId) afficherMessage(t("vote.fait"));
  } catch {
    afficherMessage(t("erreur.enregistrement"));
  }
}

// Dit à la personne si elle peut voter, et sinon ce qu'il lui manque.
function afficherStatut(monBatiment, batiments, monVote) {
  const elements = [];
  if (!monBatiment) {
    const lien = creer("a", "bouton principal", t("bat.rejoindre"));
    lien.href = "inscription.html";
    elements.push(creer("p", "", t("vote.sans")), lien);
  } else if (!estDebloque(monBatiment)) {
    const lien = creer("a", "bouton principal", t("bat.voir"));
    lien.href = `index.html?batiment=${encodeURIComponent(monBatiment.id)}`;
    const manque = phraseManquants(monBatiment);
    elements.push(creer("p", "", t("vote.bloque", { manque, nom: monBatiment.nom })), lien);
  } else {
    elements.push(creer("p", "", t("vote.ouvert", { nom: monBatiment.nom })));
    if (monVote) elements.push(creerBouton(t("vote.changer"), "bouton", () => choisir(null)));
  }

  const noms = batiments.filter(estDebloque).map((b) => b.nom).join(", ");
  if (noms) elements.push(creer("p", "votants", t("vote.batiments", { noms })));
  zoneStatut.replaceChildren(...elements);
}

function creerResultat(resto, total) {
  const pourcentage = total ? Math.round((resto.votes / total) * 100) : 0;
  const bloc = creer("div", "resultat");
  const cle = resto.votes === 1 ? "vote.resultat.un" : "vote.resultat";
  const barre = creer("span");
  barre.style.width = `${pourcentage}%`;
  const jauge = creer("div", "jauge");
  jauge.append(barre);
  bloc.append(creer("p", "", t(cle, { p: pourcentage, n: resto.votes })), jauge);
  return bloc;
}

async function afficher() {
  const [batiments, { restos, monVote }] = await Promise.all([lireBatiments(), lireVote()]);
  const monBatiment = batiments.find((b) => b.rejoint);
  const peutVoter = Boolean(monBatiment && estDebloque(monBatiment));
  const total = restos.reduce((somme, r) => somme + r.votes, 0);

  afficherStatut(monBatiment, batiments, peutVoter && monVote);
  zoneRestos.replaceChildren(
    ...restos.map((resto) => {
      const article = creerResto(resto);
      const menu = article.querySelector(".menu-resto");
      if (peutVoter && monVote) {
        // Les résultats ne s'affichent qu'après avoir voté, pour ne pas influencer.
        menu.append(creerResultat(resto, total));
        if (resto.id === monVote) {
          article.classList.add("choisi");
          menu.append(creer("p", "rejoint", t("vote.mien")));
        }
      } else if (peutVoter) {
        const nom = resto.nom[langue];
        menu.append(
          creerBouton(t("vote.voter"), "bouton principal", () => choisir(resto.id), t("vote.voter.nom", { nom })),
        );
      }
      return article;
    }),
  );
}

try {
  await afficher();
} catch {
  zoneRestos.replaceChildren(creer("p", "note large", t("erreur.chargement")));
}
