// Le seul fichier qui va chercher et enregistre les données.
// Pour l'instant elles sont fausses. À l'étape 2, elles viendront de Supabase
// et les pages n'auront pas besoin de changer.
//
// Version de test : ce que fait une personne (rejoindre, voter, proposer) est
// gardé dans SON navigateur. Les autres ne le voient pas encore.
//
// "async" partout, car Supabase répondra par internet : les pages doivent
// déjà savoir attendre.
import { ecrireMemoire, lireMemoire } from "./commun.js";

// ---------- Bâtiments ----------
// On ne transmet que le NOMBRE d'inscrits, jamais de prénom ni de numéro.

const FAUX_BATIMENTS = [
  { id: "billard", nom: "Billard", latitude: 49.2364937, longitude: 4.0076975, inscrits: 22, soirs: ["mardi", "jeudi"] },
  { id: "facultes", nom: "Les Facultés", latitude: 49.23655, longitude: 4.0040874, inscrits: 34, soirs: ["mardi", "jeudi"] },
  { id: "la-muire", nom: "La Muire", latitude: 49.2381506, longitude: 4.0002817, inscrits: 9, soirs: ["mardi", "jeudi"] },
  { id: "paul-fort", nom: "Paul Fort", latitude: 49.2415491, longitude: 4.0152545, inscrits: 29, soirs: ["mardi", "jeudi"] },
];

const CLE_MON_BATIMENT = "batfood-mon-batiment";

function lireMonBatiment() {
  try {
    return localStorage.getItem(CLE_MON_BATIMENT);
  } catch {
    return null;
  }
}

export async function lireBatiments() {
  const monBatiment = lireMonBatiment();
  return FAUX_BATIMENTS.map((b) =>
    b.id === monBatiment ? { ...b, inscrits: b.inscrits + 1, rejoint: true } : b,
  );
}

// Rien n'est envoyé et le numéro n'est pas gardé. Le début du prénom sert au code.
export async function rejoindreBatiment({ prenom, batimentId, codeParrain }) {
  localStorage.setItem(CLE_MON_BATIMENT, batimentId);
  // Le parrain compte seulement à la première inscription. Changer de bâtiment
  // ensuite ne permet ni d'en ajouter un, ni de se parrainer soi-même.
  if (lireMonCode()) return;
  ecrireMemoire(CLE_MON_CODE, creerCode(prenom));
  if (codeParrain) ecrireMemoire(CLE_MON_PARRAIN, codeParrain);
}

// ---------- Parrainage ----------
// Version de test : le code est vrai, les compteurs sont des exemples.
// Plus tard, la base vérifiera le parrain et calculera les récompenses :
// jamais le navigateur, où n'importe qui pourrait tricher.

const CLE_MON_CODE = "batfood-mon-code";
const CLE_MON_PARRAIN = "batfood-mon-parrain";
const FAUX_PARRAINAGE = { filleuls: 4, gagnees: 3, disponibles: 2, ceMois: 2 };

export const lireMonCode = () => lireMemoire(CLE_MON_CODE, "");

// "Tom" donne par exemple TOM248 : 3 lettres du prénom et 3 chiffres au hasard.
function creerCode(prenom) {
  const lettres = prenom.normalize("NFD").replace(/[^a-zA-Z]/g, "").slice(0, 3).toUpperCase();
  const chiffres = Math.floor(100 + Math.random() * 900);
  return `${lettres.length >= 2 ? lettres : "BAT"}${chiffres}`;
}

// Renvoie null si la personne n'a pas encore rejoint de bâtiment.
export async function lireParrainage() {
  // Inscrit avant l'arrivée du parrainage : on lui crée un code maintenant.
  if (!lireMonCode() && lireMonBatiment()) ecrireMemoire(CLE_MON_CODE, creerCode(""));
  const code = lireMonCode();
  if (!code) return null;
  return { ...FAUX_PARRAINAGE, code, parrain: lireMemoire(CLE_MON_PARRAIN, "") };
}

// ---------- Restos ----------
// Des exemples, sans vrai nom : aucun resto n'est encore partenaire.

const FAUX_RESTOS = [
  {
    id: "burger", image: "img/burger.svg", couleur: "jaune", nouveau: false,
    nom: { fr: "Resto burger", en: "Burger place" },
    description: { fr: "Burgers maison et frites fraîches.", en: "Homemade burgers and fresh fries." },
    plats: [
      { nom: { fr: "Cheeseburger, frites", en: "Cheeseburger and fries" }, prix: 11.5 },
      { nom: { fr: "Burger poulet croustillant", en: "Crispy chicken burger" }, prix: 12 },
      { nom: { fr: "Burger végétarien", en: "Veggie burger" }, prix: 11 },
    ],
  },
  {
    id: "pizza", image: "img/pizza.svg", couleur: "bleu", nouveau: false,
    nom: { fr: "Resto pizza", en: "Pizza place" },
    description: { fr: "Pizzas à pâte fine, cuites au four à bois.", en: "Thin-crust pizzas from a wood-fired oven." },
    plats: [
      { nom: { fr: "Margherita", en: "Margherita" }, prix: 9.5 },
      { nom: { fr: "Quatre fromages", en: "Four cheese" }, prix: 12 },
      { nom: { fr: "Pepperoni", en: "Pepperoni" }, prix: 12.5 },
    ],
  },
  {
    id: "coreen", image: "img/bibimbap.svg", couleur: "rose", nouveau: true,
    nom: { fr: "Resto coréen", en: "Korean place" },
    description: { fr: "Bols de riz et poulet frit coréen.", en: "Rice bowls and Korean fried chicken." },
    plats: [
      { nom: { fr: "Bibimbap au bœuf", en: "Beef bibimbap" }, prix: 12.5 },
      { nom: { fr: "Bibimbap au tofu", en: "Tofu bibimbap" }, prix: 11.5 },
      { nom: { fr: "Poulet frit coréen", en: "Korean fried chicken" }, prix: 12 },
    ],
  },
];

export async function lireRestos() {
  return FAUX_RESTOS;
}

// ---------- Vote de la semaine ----------

const FAUX_VOTE = { semaine: "test-1", votes: { burger: 9, pizza: 7, coreen: 12 } };
const CLE_VOTE = "batfood-vote";

// Renvoie les restos en lice, leur nombre de votes et le choix de la personne.
export async function lireVote() {
  const vote = lireMemoire(CLE_VOTE, null);
  const monVote = vote?.semaine === FAUX_VOTE.semaine ? vote.resto : null;
  const restos = FAUX_RESTOS.map((r) => ({
    ...r,
    votes: FAUX_VOTE.votes[r.id] + (r.id === monVote ? 1 : 0),
  }));
  return { restos, monVote };
}

// Un seul vote par semaine : voter à nouveau remplace le précédent.
// restoId vaut null pour retirer son vote.
export async function voter(restoId) {
  ecrireMemoire(CLE_VOTE, { semaine: FAUX_VOTE.semaine, resto: restoId });
}

// ---------- Bâtiments proposés ----------
// Adresses inventées, pour ne pas afficher celle de vraies personnes.

const FAUSSES_PROPOSITIONS = [
  { id: "p1", nom: "Résidence Exemple", adresse: "12 rue de l'Exemple, Reims", personnes: 9 },
  { id: "p2", nom: "Résidence Modèle", adresse: "4 avenue du Modèle, Reims", personnes: 5 },
  { id: "p3", nom: "", adresse: "27 rue de l'Essai, Reims", personnes: 2 },
];

const CLE_MES_PROPOSITIONS = "batfood-propositions";
const CLE_MES_REACTIONS = "batfood-reactions";

export async function lirePropositions() {
  const reactions = lireMemoire(CLE_MES_REACTIONS, []);
  return [...FAUSSES_PROPOSITIONS, ...lireMemoire(CLE_MES_PROPOSITIONS, [])]
    .map((p) => {
      const jyHabite = reactions.includes(p.id);
      return { ...p, jyHabite, personnes: p.personnes + (jyHabite ? 1 : 0) };
    })
    .sort((a, b) => b.personnes - a.personnes);
}

export async function reagir(id, jyHabite) {
  const autres = lireMemoire(CLE_MES_REACTIONS, []).filter((r) => r !== id);
  ecrireMemoire(CLE_MES_REACTIONS, jyHabite ? [...autres, id] : autres);

  // Une proposition où il ne reste personne disparaît.
  if (!jyHabite) {
    const miennes = lireMemoire(CLE_MES_PROPOSITIONS, []);
    ecrireMemoire(CLE_MES_PROPOSITIONS, miennes.filter((p) => p.id !== id));
  }
}

// Pour comparer deux adresses sans tenir compte des accents, majuscules et virgules.
const simplifier = (texte) =>
  texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Renvoie true si l'adresse était déjà proposée : on y ajoute alors la personne.
export async function proposerBatiment({ nom, adresse }) {
  const miennes = lireMemoire(CLE_MES_PROPOSITIONS, []);
  const existante = [...FAUSSES_PROPOSITIONS, ...miennes].find(
    (p) => simplifier(p.adresse) === simplifier(adresse),
  );
  if (existante) {
    await reagir(existante.id, true);
    return true;
  }
  const id = `moi-${Date.now()}`;
  ecrireMemoire(CLE_MES_PROPOSITIONS, [...miennes, { id, nom, adresse, personnes: 0 }]);
  await reagir(id, true); // la personne qui propose compte pour 1
  return false;
}
