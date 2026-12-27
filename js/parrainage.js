// Page de parrainage : le code de la personne, son lien et ses livraisons offertes.
import { creer, creerBouton, creerFenetres, creerLien, partager, t } from "./commun.js";
import { MAX_RECOMPENSES_MOIS } from "./config.js";
import { lireParrainage } from "./data.js";

const zone = document.querySelector("#espace");

function creerTicket(code) {
  const lien = creerLien({ p: code });
  const ticket = creer("section", "ticket");
  const actions = creer("div", "actions");
  const conditions = creer("a", "lien", t("parrainage.conditions"));
  conditions.href = "conditions.html";
  actions.append(
    creerBouton(t("parrainage.partager"), "bouton principal", () => partager(t("parrainage.message"), lien)),
    conditions,
  );
  ticket.append(
    creer("h2", "", t("parrainage.code")),
    creer("p", "code", code),
    creer("p", "adresse", lien.replace(/^https?:\/\//, "")),
    actions,
  );
  return ticket;
}

function creerCompteurs({ filleuls, gagnees, disponibles, ceMois }) {
  const compteurs = creer("dl", "compteurs");
  for (const [cle, nombre] of [
    ["parrainage.filleuls", filleuls],
    ["parrainage.gagnees", gagnees],
    ["parrainage.disponibles", disponibles],
  ]) {
    const bloc = creer("div");
    bloc.append(creer("dt", "", t(cle)), creer("dd", "", nombre));
    compteurs.append(bloc);
  }

  const mois = creer("div", "mois");
  mois.append(
    creer("p", "", t("parrainage.mois", { n: ceMois, max: MAX_RECOMPENSES_MOIS })),
    creerFenetres(ceMois, MAX_RECOMPENSES_MOIS),
  );

  const bloc = creer("section");
  bloc.append(creer("h2", "", t("parrainage.livraisons")), compteurs, mois);
  return bloc;
}

function creerInvitationARejoindre() {
  const bloc = creer("section");
  const lien = creer("a", "bouton principal", t("bat.rejoindre"));
  lien.href = "inscription.html";
  bloc.append(creer("h2", "", t("parrainage.sans")), lien);
  return bloc;
}

try {
  const parrainage = await lireParrainage();
  if (parrainage) {
    zone.replaceChildren(creerTicket(parrainage.code), creerCompteurs(parrainage));
    if (parrainage.parrain) {
      zone.append(creer("p", "rejoint", t("merci.parrain", { code: parrainage.parrain })));
    }
  } else {
    zone.replaceChildren(creerInvitationARejoindre());
  }
} catch {
  zone.replaceChildren(creer("p", "", t("erreur.chargement")));
}
