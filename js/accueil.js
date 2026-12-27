// Page d'accueil : la rue, la carte, la liste des bâtiments et le partage.
import { estDebloque, phraseManquants } from "./batiment.js";
import { creer, creerBouton, creerFenetres, creerLien, lireInvitation, partager, t } from "./commun.js";
import { SEUIL_DEBLOCAGE } from "./config.js";
import { lireBatiments, lireMonCode } from "./data.js";

function phraseSoirs(batiment) {
  const soirs = batiment.soirs.map((soir) => t(`jour.${soir}`)).join(t("et"));
  return estDebloque(batiment)
    ? t("soirs.debloque", { soirs })
    : t("soirs.bloque", { soirs, seuil: SEUIL_DEBLOCAGE });
}

const phraseEtat = (batiment) =>
  estDebloque(batiment) ? t("etat.debloque") : phraseManquants(batiment);

const phraseCompteur = (batiment) =>
  t("bat.compteur", { nom: batiment.nom, n: batiment.inscrits, seuil: SEUIL_DEBLOCAGE });

// ---------- Partage ----------

function partagerBatiment(batiment) {
  const texte = estDebloque(batiment)
    ? t("partage.debloque", { nom: batiment.nom })
    : t("partage.manque", { manque: phraseManquants(batiment), nom: batiment.nom });
  // Le lien ouvre la carte sur ce bâtiment. Il contient aussi le code de
  // parrainage de la personne, si elle en a un.
  return partager(texte, creerLien({ batiment: batiment.id, p: lireMonCode() }));
}

// Les boutons d'un bâtiment, dans la bulle et dans la liste.
function creerActions(batiment) {
  const actions = creer("div", "actions");
  if (batiment.rejoint) {
    actions.append(creer("p", "rejoint", t("bat.mien")));
  } else {
    const rejoindre = creer("a", "bouton principal", t("bat.rejoindre"));
    rejoindre.href = `inscription.html?batiment=${encodeURIComponent(batiment.id)}`;
    rejoindre.setAttribute("aria-label", t("bat.rejoindre.nom", { nom: batiment.nom }));
    actions.append(rejoindre);
  }
  actions.append(
    creerBouton(
      t("partage.bouton"),
      "bouton",
      () => partagerBatiment(batiment),
      t("partage.bouton.nom", { nom: batiment.nom }),
    ),
  );
  return actions;
}

// ---------- La rue ----------

// Des immeubles plus ou moins larges, pour que la rue ne soit pas toute droite.
// Avec 30 fenêtres, il faut un nombre de colonnes qui divise 30.
const LARGEURS = [5, 3, 6, 5];

// Le décor entre les immeubles, dans cet ordre, qui se répète le long de la rue.
const DECOR = ["lampadaire", "feu", "stop", "arbre"];

function creerDecor(position) {
  const nom = DECOR[position % DECOR.length];
  const image = creer("img", `decor ${nom}`);
  image.src = `img/${nom}.svg`;
  image.alt = "";
  return image;
}

function creerImmeuble(batiment, position, montrerSurLaCarte) {
  const immeuble = creerBouton(
    "",
    "immeuble",
    () => montrerSurLaCarte(batiment.id),
    `${phraseCompteur(batiment)}. ${t("bat.voir")}`,
  );
  const facade = creerFenetres(batiment.inscrits, SEUIL_DEBLOCAGE);
  facade.style.setProperty("--colonnes", LARGEURS[position % LARGEURS.length]);
  immeuble.append(
    creer("span", "nom-court", batiment.nom),
    creer("span", "nombre", `${batiment.inscrits}/${SEUIL_DEBLOCAGE}`),
    facade,
  );
  return immeuble;
}

// Remplit la rue. Elle glisse au doigt ou au trackpad quand il y a trop
// d'immeubles pour l'écran, et les flèches servent surtout à la souris.
function afficherRue(batiments, montrerSurLaCarte) {
  const rue = document.querySelector("#rue");
  const gauche = document.querySelector("#gauche");
  const droite = document.querySelector("#droite");

  rue.classList.toggle("longue", batiments.length > 4);
  const immeubles = batiments.map((b, i) => creerImmeuble(b, i, montrerSurLaCarte));
  // Chaque décor est posé à droite de son immeuble, sauf après le dernier.
  immeubles.slice(0, -1).forEach((immeuble, i) => immeuble.append(creerDecor(i)));
  rue.replaceChildren(...immeubles);

  // Un passage piéton devant chaque feu.
  const marquage = document.querySelector("#marquage");
  const placerPassages = () => {
    marquage.style.width = `${rue.scrollWidth}px`;
    const debut = rue.getBoundingClientRect().left - rue.scrollLeft;
    marquage.replaceChildren(
      ...[...rue.querySelectorAll(".feu")].map((feu) => {
        const { left, width } = feu.getBoundingClientRect();
        const passage = creer("span", "passage");
        passage.style.left = `${left - debut + width / 2}px`;
        return passage;
      }),
    );
  };

  const reglerFleches = () => {
    const reste = rue.scrollWidth - rue.clientWidth;
    document.querySelector("#fleches").hidden = reste <= 1;
    gauche.disabled = rue.scrollLeft <= 1;
    droite.disabled = rue.scrollLeft >= reste - 1;
    marquage.style.transform = `translateX(${-rue.scrollLeft}px)`; // la route suit la rue
  };
  const avancer = (sens) => rue.scrollBy({ left: sens * rue.clientWidth * 0.75 });

  gauche.addEventListener("click", () => avancer(-1));
  droite.addEventListener("click", () => avancer(1));
  rue.addEventListener("scroll", reglerFleches, { passive: true });
  // Téléphone tourné ou fenêtre agrandie : on replace tout.
  new ResizeObserver(() => {
    placerPassages();
    reglerFleches();
  }).observe(rue);
}

// ---------- Classement des bâtiments ----------
// Par nombre d'inscrits, sans aucun nom de personne.

function creerFiche(batiment, position, classement) {
  // À égalité, deux bâtiments ont le même rang.
  const rang = classement.findIndex((b) => b.inscrits === batiment.inscrits) + 1;
  const fiche = creer("li", estDebloque(batiment) ? "fiche debloque" : "fiche");
  fiche.append(
    creer("p", "rang", rang),
    creer("h3", "", batiment.nom),
    creer("p", "compteur", `${batiment.inscrits}/${SEUIL_DEBLOCAGE}`),
    creer("p", "etat", phraseEtat(batiment)),
    creer("p", "soirs", phraseSoirs(batiment)),
    creerActions(batiment),
  );
  return fiche;
}

// ---------- Carte ----------

function creerBulle(batiment) {
  const bulle = creer("div", "bulle");
  bulle.append(
    creer("strong", "", batiment.nom),
    creer("p", "", phraseEtat(batiment)),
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

  L.control.zoom({ zoomInTitle: t("carte.zoom"), zoomOutTitle: t("carte.dezoom") }).addTo(carte);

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

    epingle.getElement().setAttribute("aria-label", phraseCompteur(batiment));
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
    liste.replaceChildren(creer("li", "", t("erreur.chargement")));
    return;
  }

  // Si Leaflet ne se charge pas, la liste reste utilisable sans la carte.
  let montrerSurLaCarte = () => {};
  if (window.L) {
    montrerSurLaCarte = creerCarte(batiments);
  } else {
    document.querySelector("#carte").textContent = t("carte.erreur");
  }

  const classement = [...batiments].sort((a, b) => b.inscrits - a.inscrits);
  liste.replaceChildren(...classement.map(creerFiche));
  afficherRue(batiments, montrerSurLaCarte);

  // Venu par un lien de parrainage, et pas encore inscrit.
  document.querySelector("#invitation").hidden = !lireInvitation() || Boolean(lireMonCode());

  // Lien partagé : index.html?batiment=billard
  const demande = new URLSearchParams(location.search).get("batiment");
  if (demande) montrerSurLaCarte(demande);
}

demarrer();
