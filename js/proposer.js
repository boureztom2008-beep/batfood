// Page des bâtiments proposés : la liste, "J'y habite aussi" et le formulaire.
import { afficherMessage, creer, creerBouton, creerFenetres, t } from "./commun.js";
import { SEUIL_PROPOSITION } from "./config.js";
import { lirePropositions, proposerBatiment, reagir } from "./data.js";

const liste = document.querySelector("#propositions");
const formulaire = document.querySelector("#formulaire");
const erreur = document.querySelector("#erreur");

function phraseReste(personnes) {
  const n = SEUIL_PROPOSITION - personnes;
  if (n <= 0) return t("prop.pret");
  return n === 1 ? t("prop.manque.un") : t("prop.manque.plusieurs", { n });
}

function creerProposition(proposition) {
  const { id, nom, adresse, personnes, jyHabite } = proposition;
  const pret = personnes >= SEUIL_PROPOSITION;
  const element = creer("li", pret ? "proposition pret" : "proposition");

  const haut = creer("div", "haut");
  haut.append(
    creer("h3", "", nom || adresse),
    creer("p", "compteur", t("prop.compteur", { n: personnes, seuil: SEUIL_PROPOSITION })),
  );
  element.append(haut);
  if (nom) element.append(creer("p", "adresse", adresse));

  const actions = creer("div", "actions");
  const changer = async () => {
    try {
      await reagir(id, !jyHabite);
      await afficher();
    } catch {
      afficherMessage(t("erreur.enregistrement"));
    }
  };
  if (jyHabite) {
    actions.append(
      creer("p", "rejoint", t("prop.reagi")),
      creerBouton(t("prop.retirer"), "bouton", changer, `${t("prop.retirer")}, ${nom || adresse}`),
    );
  } else {
    actions.append(
      creerBouton(t("prop.reagir"), "bouton principal", changer, `${t("prop.reagir")}, ${nom || adresse}`),
    );
  }

  element.append(
    creerFenetres(personnes, SEUIL_PROPOSITION),
    creer("p", "reste", phraseReste(personnes)),
    actions,
  );
  return element;
}

async function afficher() {
  const propositions = await lirePropositions();
  liste.replaceChildren(...propositions.map(creerProposition));
}

// Une adresse complète : un numéro, puis au moins trois mots (type de rue, nom, ville).
const adresseValide = (texte) => /\d/.test(texte) && (texte.match(/\p{L}{2,}/gu) ?? []).length >= 3;

formulaire.addEventListener("submit", async (evenement) => {
  evenement.preventDefault(); // la page ne se recharge pas
  const { nom, adresse } = formulaire.elements;
  erreur.textContent = "";
  adresse.removeAttribute("aria-invalid");

  if (!adresseValide(adresse.value)) {
    erreur.textContent = t("prop.adresse");
    adresse.setAttribute("aria-invalid", "true");
    adresse.focus();
    return;
  }
  try {
    const existait = await proposerBatiment({ nom: nom.value.trim(), adresse: adresse.value.trim() });
    formulaire.reset();
    await afficher();
    liste.scrollIntoView({ block: "start" });
    afficherMessage(t(existait ? "prop.existe" : "prop.ajoute"));
  } catch {
    erreur.textContent = t("erreur.enregistrement");
  }
});

try {
  await afficher();
} catch {
  liste.replaceChildren(creer("li", "", t("erreur.chargement")));
}
