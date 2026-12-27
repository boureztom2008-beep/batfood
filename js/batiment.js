// Petites règles sur un bâtiment, utilisées par plusieurs pages.
import { SEUIL_DEBLOCAGE } from "./config.js";

export const estDebloque = (batiment) => batiment.inscrits >= SEUIL_DEBLOCAGE;

export function phraseManquants(batiment) {
  const manque = SEUIL_DEBLOCAGE - batiment.inscrits;
  return manque === 1 ? "Il manque 1 personne" : `Il manque ${manque} personnes`;
}
