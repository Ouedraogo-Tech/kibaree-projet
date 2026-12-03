/*
 * AVANT LE GUICHET — logique du prototype web.
 * Les données de la fiche sont chargées depuis manifest.js,
 * qui reprend manifest_demo.json du dossier Android fourni.
 * Aucun serveur ni compte n'est utilisé. La dictée vocale dépend du navigateur.
 */

const fiche = window.FASO_MANIFEST;
const session = {
  langue: "fr",             // Langue choisie : fr ou mo.
  index: 0,                 // Élément actuellement présenté.
  reponses: {},             // true = je l'ai, false = il me manque, absent = non répondu.
  fichePerimeeForcee: false,
  audioManquantForce: false
};

const e = (id) => document.getElementById(id);
const screens = ["home", "process", "preparation", "result", "info"];
let reconnaissanceVocale = null;
let reponseVocale = "";

/* Affiche un écran et masque les autres. */
function afficherEcran(nom) {
  screens.forEach((screen) => e(`screen-${screen}`).classList.toggle("active", screen === nom));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* Affiche une notification discrète au bas de l'écran. */
let toastTimer;
function notifier(message) {
  const toast = e("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

/* Retourne le texte de la fiche dans la langue choisie. */
function texteDans(objet) {
  return objet?.[session.langue] ?? objet?.fr ?? "";
}

/* Détermine si la date de révision est dépassée. */
function fichePerimee() {
  if (session.fichePerimeeForcee) return true;
  const date = new Date(`${fiche.dateRevision}T00:00:00`);
  const maintenant = new Date();
  maintenant.setHours(0, 0, 0, 0);
  return !Number.isNaN(date.getTime()) && date < maintenant;
}

/* Met à jour l'avertissement de démonstration et celui de péremption. */
function actualiserBandeaux() {
  e("demoBanner").classList.toggle("hidden", fiche.statut !== "demo");
  e("expiryBanner").classList.toggle("hidden", !fichePerimee());
}

/* Lit un fichier audio intégré dans les ressources du projet. */
async function lireAudio(chemin) {
  if (!chemin) {
    notifier("Aucun enregistrement audio n'est associé à cette consigne.");
    return;
  }
  if (session.audioManquantForce) {
    notifier("Son indisponible dans cette simulation. Le texte reste affiché.");
    return;
  }

  const lecteur = e("audioPlayer");
  lecteur.pause();
  lecteur.src = chemin;
  try {
    await lecteur.play();
  } catch (erreur) {
    notifier("Lecture impossible. Vérifiez que le dossier assets est présent.");
  }
}

/* Lit un son global du manifeste (accueil, fin, erreur, etc.). */
function lireSon(cle) {
  const bloc = fiche.sons?.[cle]?.[session.langue];
  if (bloc) lireAudio(bloc.audio);
}

/* Met à jour tous les sélecteurs de langue visibles. */
function actualiserLangue() {
  ["languageSwitch", "prepLanguage", "resultLanguage"].forEach((id) => {
    if (e(id)) e(id).textContent = session.langue === "fr" ? "FR" : "MŌ";
  });
  document.querySelectorAll(".language-card").forEach((bouton) => {
    bouton.classList.toggle("selected", bouton.dataset.language === session.langue);
  });
}

/* Change la langue sans effacer les réponses déjà données. */
function changerLangue() {
  session.langue = session.langue === "fr" ? "mo" : "fr";
  actualiserLangue();
  afficherProcessus();
  afficherEtape();
  afficherResultat();
  notifier(`Langue sélectionnée : ${session.langue === "fr" ? "français" : "mooré"}.`);
}

/* Remplit l'écran qui décrit la démarche. */
function afficherProcessus() {
  e("processTitle").textContent = texteDans(fiche.demarche.libelle);
  e("processScope").textContent = texteDans(fiche.demarche.perimetre);
  e("commune").textContent = fiche.commune;
  e("landmark").textContent = texteDans(fiche.repere);
  e("service").textContent = fiche.service;
  actualiserBandeaux();
}

/* Met à jour le compteur et la barre de progression. */
function actualiserProgression() {
  const total = fiche.etapes.length;
  const numero = session.index + 1;
  const pourcentage = Math.round((numero / total) * 100);
  e("stepCounter").textContent = `Élément ${numero} sur ${total}`;
  e("progressPercent").textContent = `${pourcentage} %`;
  e("progressBar").style.width = `${pourcentage}%`;
}

/* Affiche la question et le pictogramme de l'élément courant. */
function afficherEtape() {
  const etape = fiche.etapes[session.index];
  if (!etape) return;

  const question = texteDans(etape.question);
  const reponse = session.reponses[etape.id];

  actualiserProgression();
  e("stepPicture").src = etape.pictogramme;
  e("stepPicture").alt = `Illustration : ${texteDans({fr: etape.texte.fr, mo: etape.texte.mo})}`;
  e("stepQuestion").textContent = question.texte;
  e("stepName").textContent = texteDans(etape.texte);
  e("savedAnswer").textContent = reponse === true
    ? "Réponse enregistrée : « Je l'ai ». Vous pouvez la corriger."
    : reponse === false
      ? "Réponse enregistrée : « Il me manque ». Vous pouvez la corriger."
      : "Aucune réponse sélectionnée.";

  e("haveIt").classList.toggle("selected", reponse === true);
  e("missingIt").classList.toggle("selected", reponse === false);
  e("previousStep").disabled = session.index === 0;
  e("nextStep").textContent = session.index === fiche.etapes.length - 1 ? "Voir le résultat →" : "Suivant →";
  actualiserBandeaux();
}

/* Joue la question audio de l'élément en cours. */
function relireQuestion() {
  const etape = fiche.etapes[session.index];
  lireAudio(etape?.question?.[session.langue]?.audio);
}

/* Enregistre la réponse puis avance ou affiche le bilan. */
function repondre(present) {
  const etape = fiche.etapes[session.index];
  session.reponses[etape.id] = present;
  afficherEtape();
  lireSon(present ? "j_ai" : "il_manque");

  if (session.index < fiche.etapes.length - 1) {
    setTimeout(() => {
      session.index += 1;
      afficherEtape();
      relireQuestion();
    }, 250);
  } else {
    setTimeout(() => {
      afficherResultat();
      afficherEcran("result");
      lireSon("fin");
    }, 250);
  }
}

/* Construit un élément de résultat avec pictogramme et état. */
function creerLigneResultat(etape, statut) {
  const ligne = document.createElement("div");
  ligne.className = "result-item";

  const image = document.createElement("img");
  image.src = etape.pictogramme;
  image.alt = "";

  const texte = document.createElement("div");
  const nom = document.createElement("b");
  nom.textContent = texteDans(etape.texte);
  const detail = document.createElement("small");
  detail.textContent = statut === "missing"
    ? texteDans(etape.recap_il_manque).texte
    : "Réponse non renseignée — à confirmer avant le déplacement.";

  texte.append(nom, detail);
  ligne.append(image, texte);
  return ligne;
}

/* Affiche les pièces manquantes et celles qui restent à confirmer. */
function afficherResultat() {
  const manquants = fiche.etapes.filter((etape) => session.reponses[etape.id] === false);
  const nonConfirmes = fiche.etapes.filter((etape) => !Object.prototype.hasOwnProperty.call(session.reponses, etape.id));
  const toutPresent = fiche.etapes.every((etape) => session.reponses[etape.id] === true);

  e("allPresent").classList.toggle("hidden", !toutPresent);
  e("remainingSummary").classList.toggle("hidden", toutPresent);
  e("remainingCount").textContent = manquants.length + nonConfirmes.length;

  e("missingGroup").classList.toggle("hidden", manquants.length === 0);
  e("unconfirmedGroup").classList.toggle("hidden", nonConfirmes.length === 0);
  e("missingList").replaceChildren(...manquants.map((etape) => creerLigneResultat(etape, "missing")));
  e("unconfirmedList").replaceChildren(...nonConfirmes.map((etape) => creerLigneResultat(etape, "unconfirmed")));

  e("resultLandmark").textContent = texteDans(fiche.repere);
  e("resultService").textContent = `Service : ${fiche.service}`;
  e("resultSource").textContent = fiche.source;
  e("resultVersion").textContent = `Vérifié le ${fiche.dateVerification} · Version : ${fiche.contentVersion}`;
  actualiserBandeaux();
}

/* Lecture séquentielle des rappels de pièces manquantes, puis repère du guichet. */
async function relireBilan() {
  for (const etape of fiche.etapes) {
    if (session.reponses[etape.id] === false) {
      const bloc = etape.recap_il_manque?.[session.langue];
      if (bloc) await lireAudio(bloc.audio);
    }
  }
  lireSon("guichet");
}

/* Réinitialise la session pour un nouvel usager. */
function recommencer() {
  session.reponses = {};
  session.index = 0;
  afficherEtape();
  afficherEcran("home");
  notifier("La session précédente a été effacée.");
}


/* Démarre la reconnaissance vocale native du navigateur pour le français.
   Le mooré reste saisissable au clavier : sa reconnaissance n'est pas
   fournie de façon fiable par les API vocales natives des navigateurs. */
function demarrerDicteeVocale() {
  const APIReconnaissance = window.SpeechRecognition || window.webkitSpeechRecognition;
  const statut = e("voiceStatus");
  const bouton = e("voiceStart");

  if (session.langue !== "fr") {
    statut.textContent = "La dictée vocale en mooré n'est pas encore disponible. Vous pouvez saisir votre question au clavier.";
    return;
  }
  if (!APIReconnaissance) {
    statut.textContent = "Ce navigateur ne propose pas la reconnaissance vocale. Essayez Chrome ou saisissez votre question au clavier.";
    return;
  }
  if (!window.isSecureContext && location.hostname !== "localhost") {
    statut.textContent = "Pour autoriser le microphone, ouvrez le site en HTTPS ou sur localhost.";
    return;
  }

  try {
    reconnaissanceVocale = new APIReconnaissance();
    reconnaissanceVocale.lang = "fr-FR";
    reconnaissanceVocale.continuous = false;
    reconnaissanceVocale.interimResults = true;
    reconnaissanceVocale.maxAlternatives = 1;
    bouton.classList.add("recording");
    bouton.innerHTML = '<span aria-hidden="true">⏹</span> <b>Écoute en cours…</b>';
    statut.textContent = "Parlez maintenant. Autorisez l'accès au microphone si le navigateur le demande.";

    reconnaissanceVocale.onresult = (event) => {
      let texteFinal = "";
      let texteTemporaire = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const morceau = event.results[i][0].transcript;
        if (event.results[i].isFinal) texteFinal += morceau;
        else texteTemporaire += morceau;
      }
      const zone = e("voiceTranscript");
      if (texteFinal) zone.value = `${zone.value} ${texteFinal}`.trim();
      statut.textContent = texteTemporaire
        ? `Reconnaissance en cours : ${texteTemporaire}`
        : "Votre parole a été transcrite. Vous pouvez corriger le texte.";
    };
    reconnaissanceVocale.onerror = (event) => {
      const messages = {
        "not-allowed": "Accès au microphone refusé. Autorisez-le dans les paramètres du navigateur.",
        "no-speech": "Aucune parole détectée. Réessayez près du microphone.",
        "audio-capture": "Aucun microphone utilisable n'a été détecté."
      };
      statut.textContent = messages[event.error] || `Problème de reconnaissance vocale : ${event.error}.`;
    };
    reconnaissanceVocale.onend = () => {
      bouton.classList.remove("recording");
      bouton.innerHTML = '<span aria-hidden="true">🎤</span> <b>Appuyer pour parler</b>';
      reconnaissanceVocale = null;
    };
    reconnaissanceVocale.start();
  } catch (erreur) {
    bouton.classList.remove("recording");
    bouton.innerHTML = '<span aria-hidden="true">🎤</span> <b>Appuyer pour parler</b>';
    statut.textContent = "Impossible de démarrer le microphone. Vérifiez ses autorisations.";
  }
}

/* Réponse illustrative locale : aucune IA ni base administrative n'est appelée. */
function envoyerQuestionVocale() {
  const question = e("voiceTranscript").value.trim();
  if (!question) {
    notifier("Dictez ou saisissez d'abord votre question.");
    return;
  }
  reponseVocale = "Votre question a bien été enregistrée dans cette démonstration. Dans une version complète de Faso Relais, elle sera analysée pour identifier la démarche concernée et vous orienter vers des informations validées. Pour le moment, aucune réponse administrative réelle n'est générée.";
  e("voiceResponse").textContent = reponseVocale;
  e("voiceResponse").classList.remove("hidden");
  e("voiceReadResponse").classList.remove("hidden");
  e("voiceStatus").textContent = "Question transcrite. La réponse ci-dessous illustre le futur fonctionnement de l'assistant.";
}

/* Lit la réponse de démonstration avec la synthèse vocale du navigateur. */
function lireReponseVocale() {
  if (!reponseVocale || !window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    notifier("La lecture vocale n'est pas disponible dans ce navigateur.");
    return;
  }
  window.speechSynthesis.cancel();
  const message = new SpeechSynthesisUtterance(reponseVocale);
  message.lang = "fr-FR";
  window.speechSynthesis.speak(message);
}

/* Remplit les informations générales et les options de test. */
function afficherInformations() {
  e("infoVersion").textContent =
    `Version du contenu : ${fiche.contentVersion}. Statut : ${fiche.statut}. Vérifié le ${fiche.dateVerification}.`;
  e("simulateExpiry").checked = session.fichePerimeeForcee;
  e("simulateMissingAudio").checked = session.audioManquantForce;
}

/* Initialise tous les événements des boutons et options. */
function initialiser() {
  actualiserBandeaux();
  afficherProcessus();
  afficherEtape();
  actualiserLangue();

  // Choix de langue sur l'écran d'accueil.
  document.querySelectorAll(".language-card").forEach((bouton) => {
    bouton.addEventListener("click", () => {
      session.langue = bouton.dataset.language;
      actualiserLangue();
      lireSon("accueil");
    });
  });

  // Assistant vocal : dictée, validation de la transcription et lecture de la réponse.
  e("voiceStart").addEventListener("click", demarrerDicteeVocale);
  e("voiceSend").addEventListener("click", envoyerQuestionVocale);
  e("voiceReadResponse").addEventListener("click", lireReponseVocale);
  e("voiceClear").addEventListener("click", () => {
    e("voiceTranscript").value = "";
    e("voiceResponse").classList.add("hidden");
    e("voiceReadResponse").classList.add("hidden");
    e("voiceStatus").textContent = "Texte effacé. Vous pouvez poser une nouvelle question.";
  });

  e("homeContinue").addEventListener("click", () => {
    afficherProcessus();
    afficherEcran("process");
  });
  e("startPreparation").addEventListener("click", () => {
    session.index = 0;
    afficherEtape();
    afficherEcran("preparation");
    relireQuestion();
  });

  // Sélecteurs de langue sur les écrans internes.
  ["languageSwitch", "prepLanguage", "resultLanguage"].forEach((id) => {
    e(id).addEventListener("click", changerLangue);
  });

  e("haveIt").addEventListener("click", () => repondre(true));
  e("missingIt").addEventListener("click", () => repondre(false));
  e("repeatQuestion").addEventListener("click", relireQuestion);

  e("previousStep").addEventListener("click", () => {
    if (session.index > 0) {
      session.index -= 1;
      afficherEtape();
      relireQuestion();
    }
  });
  e("nextStep").addEventListener("click", () => {
    if (session.index < fiche.etapes.length - 1) {
      session.index += 1;
      afficherEtape();
      relireQuestion();
    } else {
      afficherResultat();
      afficherEcran("result");
    }
  });
  e("prepBack").addEventListener("click", () => {
    afficherEcran("process");
  });

  // Navigation générale et page d'informations.
  document.querySelectorAll("[data-back]").forEach((bouton) => {
    bouton.addEventListener("click", () => afficherEcran(bouton.dataset.back));
  });
  e("infoButton").addEventListener("click", () => {
    afficherInformations();
    afficherEcran("info");
  });

  // Actions disponibles sur le bilan.
  e("replayResult").addEventListener("click", relireBilan);
  e("editAnswers").addEventListener("click", () => {
    session.index = 0;
    afficherEtape();
    afficherEcran("preparation");
  });
  e("restart").addEventListener("click", recommencer);

  // Commutateurs utilisés pour tester les cas de panne et de péremption.
  e("simulateExpiry").addEventListener("change", (event) => {
    session.fichePerimeeForcee = event.target.checked;
    actualiserBandeaux();
  });
  e("simulateMissingAudio").addEventListener("change", (event) => {
    session.audioManquantForce = event.target.checked;
    notifier(event.target.checked
      ? "Simulation activée : le texte restera disponible sans audio."
      : "Lecture audio réactivée.");
  });
}

document.addEventListener("DOMContentLoaded", initialiser);
