// Page d'inscription : vérifie le formulaire, puis rejoint le bâtiment.
import { estDebloque, phraseManquants } from "./batiment.js";
import { lireBatiments, rejoindreBatiment } from "./data.js";

const formulaire = document.querySelector("#formulaire");
const choix = document.querySelector("#batiment");
const erreur = document.querySelector("#erreur");

// Accepte 06 12 34 56 78, ou un numéro étranger qui commence par +.
function telephoneValide(texte) {
  const numero = texte.replace(/[\s.()-]/g, "");
  return /^0[1-9]\d{8}$/.test(numero) || /^\+\d{8,15}$/.test(numero);
}

function signaler(champ, texte) {
  erreur.textContent = texte;
  champ.setAttribute("aria-invalid", "true");
  champ.focus();
}

async function envoyer(evenement) {
  evenement.preventDefault(); // la page ne se recharge pas
  erreur.textContent = "";
  for (const champ of formulaire.elements) champ.removeAttribute("aria-invalid");

  const { prenom, telephone, batiment, accord } = formulaire.elements;
  if (!prenom.value.trim()) return signaler(prenom, "Écris ton prénom.");
  if (!telephoneValide(telephone.value)) {
    return signaler(telephone, "Vérifie ton numéro, par exemple 06 12 34 56 78.");
  }
  if (!batiment.value) return signaler(batiment, "Choisis ton bâtiment.");
  if (!accord.checked) return signaler(accord, "Coche la case pour qu'on puisse utiliser ton numéro.");

  try {
    await rejoindreBatiment({
      prenom: prenom.value.trim(),
      telephone: telephone.value,
      batimentId: batiment.value,
    });
    const rejoint = (await lireBatiments()).find((b) => b.id === batiment.value);
    afficherMerci(rejoint);
  } catch {
    erreur.textContent = "L'inscription n'a pas marché. Réessaie dans un instant.";
  }
}

function afficherMerci(batiment) {
  document.querySelector("#merci-titre").textContent = `Tu as rejoint ${batiment.nom}`;
  document.querySelector("#merci-texte").textContent = estDebloque(batiment)
    ? "Le bâtiment est débloqué."
    : `${phraseManquants(batiment)} pour débloquer la livraison. Partage le lien à tes voisins.`;
  document.querySelector("#merci-lien").href = `index.html?batiment=${encodeURIComponent(batiment.id)}`;

  formulaire.reset(); // on efface le prénom et le numéro de la page
  document.querySelector("#inscription").hidden = true;
  document.querySelector("#merci").hidden = false;
  document.querySelector("#merci-titre").focus();
}

async function demarrer() {
  try {
    const batiments = await lireBatiments();
    for (const b of batiments) choix.add(new Option(b.nom, b.id));
    // Bouton « Rejoindre » : inscription.html?batiment=billard
    const demande = new URLSearchParams(location.search).get("batiment");
    if (batiments.some((b) => b.id === demande)) choix.value = demande;
  } catch {
    erreur.textContent = "Les bâtiments ne se chargent pas. Recharge la page.";
  }
}

formulaire.addEventListener("submit", envoyer);
demarrer();
