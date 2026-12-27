// Le seul fichier qui va chercher les données.
// Étape 1 : elles sont fausses. Étape 2 : elles viendront de Supabase,
// et les pages n'auront pas besoin de changer.
//
// On ne transmet que le NOMBRE d'inscrits, jamais de prénom ni de numéro.

const FAUX_BATIMENTS = [
  { id: "billard", nom: "Billard", type: "CROUS", latitude: 49.2364937, longitude: 4.0076975, inscrits: 22, soirs: ["mardi", "jeudi"] },
  { id: "facultes", nom: "Les Facultés", type: "CROUS", latitude: 49.23655, longitude: 4.0040874, inscrits: 34, soirs: ["mardi", "jeudi"] },
  { id: "la-muire", nom: "La Muire", type: "CROUS", latitude: 49.2381506, longitude: 4.0002817, inscrits: 9, soirs: ["mardi", "jeudi"] },
  { id: "paul-fort", nom: "Paul Fort", type: "CROUS", latitude: 49.2415491, longitude: 4.0152545, inscrits: 29, soirs: ["mardi", "jeudi"] },
];

// "async" car Supabase répondra par internet : la page doit déjà savoir attendre.
export async function lireBatiments() {
  const monBatiment = lireMonBatiment();
  return FAUX_BATIMENTS.map((b) =>
    b.id === monBatiment ? { ...b, inscrits: b.inscrits + 1, rejoint: true } : b,
  );
}

// Version de test : le prénom et le numéro reçus ne sont ni envoyés ni gardés.
// On retient seulement le bâtiment choisi, dans ce navigateur, pour voir le
// compteur monter. À l'étape 2, cette fonction enverra l'inscription à Supabase.
export async function rejoindreBatiment({ batimentId }) {
  localStorage.setItem(CLE_MON_BATIMENT, batimentId);
}

const CLE_MON_BATIMENT = "batfood-mon-batiment";

function lireMonBatiment() {
  try {
    return localStorage.getItem(CLE_MON_BATIMENT);
  } catch {
    return null; // certains navigateurs bloquent ce stockage
  }
}
