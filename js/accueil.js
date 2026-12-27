// Page d'accueil : la carte, la liste des bâtiments et le partage.
import { estDebloque, phraseManquants } from "./batiment.js";
import { SEUIL_DEBLOCAGE } from "./config.js";
import { lireBatiments } from "./data.js";

// ---------- Petites fonctions utiles ----------

// Crée un élément HTML. On passe par textContent (et pas innerHTML) :
// un nom de bâtiment proposé par un inconnu ne pourra pas injecter de code.
function creer(balise, classe, texte) {
  const element = document.createElement(balise);
  if (classe) element.className = classe;
  if (texte !== undefined) element.textContent = texte;
  return element;
}

function phraseSoirs(batiment) {
  const soirs = batiment.soirs.map((soir) => `le ${soir}`).join(" et ");
  return estDebloque(batiment)
    ? `Livraison ${soirs} à 19h30`
    : `Livraison ${soirs} dès ${SEUIL_DEBLOCAGE} inscrits`;
}

// ---------- Partage ----------

let minuterieMessage;
function afficherMessage(texte) {
  const zone = document.querySelector("#message");
  zone.textContent = texte;
  zone.classList.add("visible");
  clearTimeout(minuterieMessage);
  minuterieMessage = setTimeout(() => zone.classList.remove("visible"), 3500);
}

async function partager(batiment) {
  const texte = estDebloque(batiment)
    ? `${batiment.nom} : bâtiment débloqué sur Bat'Food, inscris-toi`
    : `${phraseManquants(batiment)} à ${batiment.nom}, inscris-toi`;

  // Le lien ouvre directement la carte sur ce bâtiment.
  const lien = new URL(location.pathname, location.origin);
  lien.searchParams.set("batiment", batiment.id);

  // Sur téléphone : le menu de partage habituel (Instagram, WhatsApp...).
  if (navigator.share) {
    try {
      await navigator.share({ text: texte, url: lien.href });
      return;
    } catch (erreur) {
      if (erreur.name === "AbortError") return; // la personne a fermé le menu
    }
  }

  // Sinon, on copie le message.
  try {
    await navigator.clipboard.writeText(`${texte} : ${lien.href}`);
    afficherMessage("Message copié, tu peux le coller où tu veux.");
  } catch {
    afficherMessage("Le partage n'a pas marché. Copie l'adresse de la page.");
  }
}

function boutonPartager(batiment) {
  const bouton = creer("button", "bouton", "Partager");
  bouton.type = "button";
  bouton.setAttribute("aria-label", `Partager ${batiment.nom}`);
  bouton.addEventListener("click", () => partager(batiment));
  return bouton;
}

// Les boutons d'un bâtiment, dans la bulle et dans la liste.
function creerActions(batiment) {
  const actions = creer("div", "actions");
  if (batiment.rejoint) {
    actions.append(creer("p", "rejoint", "C'est ton bâtiment"));
  } else {
    const rejoindre = creer("a", "bouton principal", "Rejoindre");
    rejoindre.href = `inscription.html?batiment=${encodeURIComponent(batiment.id)}`;
    rejoindre.setAttribute("aria-label", `Rejoindre ${batiment.nom}`);
    actions.append(rejoindre);
  }
  actions.append(boutonPartager(batiment));
  return actions;
}

// ---------- Liste des bâtiments ----------

// La façade : une fenêtre par place, allumée pour chaque inscrit.
function creerFacade(batiment) {
  const facade = creer("div", "facade");
  facade.setAttribute("aria-hidden", "true"); // le compteur dit déjà la même chose
  for (let i = 0; i < SEUIL_DEBLOCAGE; i++) {
    facade.append(creer("span", i < batiment.inscrits ? "fenetre allumee" : "fenetre"));
  }
  return facade;
}

function creerFiche(batiment, montrerSurLaCarte) {
  const fiche = creer("li", estDebloque(batiment) ? "fiche debloque" : "fiche");

  const nom = creer("h3");
  const lienCarte = creer("button", "nom", batiment.nom);
  lienCarte.type = "button";
  lienCarte.title = "Voir sur la carte";
  lienCarte.addEventListener("click", () => montrerSurLaCarte(batiment.id));
  nom.append(lienCarte);

  const infos = creer("div", "infos");
  infos.append(
    nom,
    creer("p", "compteur", `${batiment.inscrits}/${SEUIL_DEBLOCAGE}`),
    creer("p", "etat", estDebloque(batiment) ? "Débloqué" : phraseManquants(batiment)),
    creer("p", "soirs", phraseSoirs(batiment)),
    creerActions(batiment),
  );

  fiche.append(creerFacade(batiment), infos);
  return fiche;
}

// ---------- Carte ----------

function creerBulle(batiment) {
  const bulle = creer("div", "bulle");
  bulle.append(
    creer("strong", "", batiment.nom),
    creer("p", "", estDebloque(batiment) ? "Débloqué" : phraseManquants(batiment)),
    creer("p", "", phraseSoirs(batiment)),
    creerActions(batiment),
  );
  return bulle;
}

// Dessine la carte et renvoie une fonction qui ouvre l'épingle d'un bâtiment.
function creerCarte(batiments) {
  const L = window.L; // Leaflet, chargé dans index.html
  const sansAnimation = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const carte = L.map("carte", {
    scrollWheelZoom: true, // molette, ou deux doigts qui glissent sur le trackpad
    touchZoom: true, // pincer ou écarter deux doigts sur téléphone
    zoomControl: false, // remis juste après, en français
    zoomSnap: 0.25,
    zoomAnimation: !sansAnimation,
    fadeAnimation: !sansAnimation,
  });

  L.control.zoom({ zoomInTitle: "Zoomer", zoomOutTitle: "Dézoomer" }).addTo(carte);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(carte);

  // Cadre la carte pour que toutes les épingles soient visibles.
  // À faire avant de les ajouter : Leaflet ne les dessine que sur une carte cadrée.
  carte.fitBounds(
    batiments.map((b) => [b.latitude, b.longitude]),
    { paddingTopLeft: [40, 60], paddingBottomRight: [40, 30], maxZoom: 17 },
  );

  const epingles = new Map();
  for (const batiment of batiments) {
    const compteur = `${batiment.inscrits}/${SEUIL_DEBLOCAGE}`;
    const epingle = L.marker([batiment.latitude, batiment.longitude], {
      icon: L.divIcon({
        className: estDebloque(batiment) ? "epingle debloque" : "epingle",
        html: `<span>${compteur}</span>`,
        iconSize: [64, 44],
        iconAnchor: [32, 44], // la pointe, en bas au milieu
        popupAnchor: [0, -42],
      }),
    }).addTo(carte);

    epingle.getElement().setAttribute("aria-label", `${batiment.nom}, ${compteur} inscrits`);
    epingle.bindPopup(creerBulle(batiment), { maxWidth: 260 });
    epingles.set(batiment.id, epingle);
  }

  return (id) => {
    const epingle = epingles.get(id);
    if (!epingle) return;
    document.querySelector("#carte").scrollIntoView({
      block: "center",
      behavior: sansAnimation ? "auto" : "smooth",
    });
    epingle.openPopup();
  };
}

// ---------- Démarrage ----------

async function demarrer() {
  const liste = document.querySelector("#liste");
  let batiments;
  try {
    batiments = await lireBatiments();
  } catch {
    liste.replaceChildren(creer("li", "", "Les bâtiments ne se chargent pas. Recharge la page."));
    return;
  }

  // Si Leaflet ne se charge pas, la liste reste utilisable sans la carte.
  let montrerSurLaCarte = () => {};
  if (window.L) {
    montrerSurLaCarte = creerCarte(batiments);
  } else {
    document.querySelector("#carte").textContent = "La carte ne se charge pas. La liste reste à jour.";
  }

  liste.replaceChildren(...batiments.map((b) => creerFiche(b, montrerSurLaCarte)));

  // Lien partagé : index.html?batiment=billard
  const demande = new URLSearchParams(location.search).get("batiment");
  if (demande) montrerSurLaCarte(demande);
}

demarrer();
