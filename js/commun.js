// Ce que toutes les pages partagent : la langue et quelques fonctions utiles.
import { TEXTES } from "./textes.js";

// ---------- Mémoire du navigateur ----------
// Certains navigateurs la bloquent : dans ce cas on fait comme si elle était vide.

export function lireMemoire(cle, defaut) {
  try {
    return JSON.parse(localStorage.getItem(cle)) ?? defaut;
  } catch {
    return defaut;
  }
}

export function ecrireMemoire(cle, valeur) {
  localStorage.setItem(cle, JSON.stringify(valeur));
}

// ---------- Langue ----------
// Le choix de la personne d'abord, sinon la langue de son téléphone.

const CLE_LANGUE = "batfood-langue";

function choisirLangue() {
  const choix = lireMemoire(CLE_LANGUE, null);
  if (choix === "fr" || choix === "en") return choix;
  return navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en";
}

export const langue = choisirLangue();

// t("manque.plusieurs", { n: 8 }) donne "Il manque 8 personnes".
export function t(cle, valeurs = {}) {
  const texte = TEXTES[langue][cle] ?? TEXTES.fr[cle] ?? cle;
  return texte.replace(/\{(\w+)\}/g, (_, nom) => valeurs[nom] ?? "");
}

function traduirePage() {
  document.documentElement.lang = langue;
  if (langue === "fr") return; // les pages sont déjà écrites en français
  for (const element of document.querySelectorAll("[data-t]")) {
    element.textContent = t(element.dataset.t);
  }
  for (const element of document.querySelectorAll("[data-t-aria]")) {
    element.setAttribute("aria-label", t(element.dataset.tAria));
  }
}

function preparerBoutonLangue() {
  const bouton = document.querySelector("#langue");
  const autre = langue === "fr" ? "en" : "fr";
  bouton.textContent = autre === "en" ? "English" : "Français";
  bouton.lang = autre;
  bouton.addEventListener("click", () => {
    try {
      ecrireMemoire(CLE_LANGUE, autre);
    } catch {
      return;
    }
    location.reload();
  });
}

traduirePage();
preparerBoutonLangue();

// ---------- Fonctions utiles ----------

// Crée un élément HTML. On passe par textContent (et pas innerHTML) :
// une adresse proposée par un inconnu ne pourra pas injecter de code.
export function creer(balise, classe, texte) {
  const element = document.createElement(balise);
  if (classe) element.className = classe;
  if (texte !== undefined) element.textContent = texte;
  return element;
}

export function creerBouton(texte, classe, action, description) {
  const bouton = creer("button", classe, texte);
  bouton.type = "button";
  if (description) bouton.setAttribute("aria-label", description);
  bouton.addEventListener("click", action);
  return bouton;
}

// Une rangée de fenêtres : allumées jusqu'à "nombre", éteintes jusqu'à "total".
export function creerFenetres(nombre, total) {
  const fenetres = creer("div", "fenetres");
  fenetres.setAttribute("aria-hidden", "true"); // le compteur dit déjà la même chose
  for (let i = 0; i < total; i++) {
    fenetres.append(creer("span", i < nombre ? "allumee" : ""));
  }
  return fenetres;
}

let minuterieMessage;
export function afficherMessage(texte) {
  const zone = document.querySelector("#message");
  zone.textContent = texte;
  zone.classList.add("visible");
  clearTimeout(minuterieMessage);
  minuterieMessage = setTimeout(() => zone.classList.remove("visible"), 3500);
}
