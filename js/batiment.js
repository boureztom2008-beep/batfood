// Petites règles sur un bâtiment, utilisées par plusieurs pages.
import { t } from "./commun.js";
import { SEUIL_DEBLOCAGE } from "./config.js";

export const estDebloque = (batiment) => batiment.inscrits >= SEUIL_DEBLOCAGE;

export function phraseManquants(batiment) {
  const n = SEUIL_DEBLOCAGE - batiment.inscrits;
  return n === 1 ? t("manque.un") : t("manque.plusieurs", { n });
}
