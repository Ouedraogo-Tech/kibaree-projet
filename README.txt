FASO RELAIS — PROTOTYPE WEB KIIBARÉ

Cette version a été reconstruite à partir du nouvel archive Hackaton_MIN-main.zip.
Elle reprend le parcours de l'application Android Kiibaré « Avant le guichet » et le manifeste assets/content/manifest_demo.json.

ORGANISATION
- index.html : structure des écrans.
- css/styles.css : style graphique responsive.
- js/manifest.js : manifeste JSON de démonstration repris du projet Android.
- js/app.js : navigation, langue, checklist, bilan, options de test et lecture audio.
- assets/audio/fr et assets/audio/mo : enregistrements vocaux français et mooré.
- assets/pictos : illustrations des pièces à vérifier.
- assets/content : manifest_demo.json et manifest_pilote.json originaux.

LANCEMENT
1. Décompresser l'archive.
2. Ouvrir le dossier dans Visual Studio Code.
3. Lancer index.html avec Live Server, ou ouvrir directement le fichier dans un navigateur.
4. Choisir Français ou Mooré.
5. Suivre les trois questions de préparation et afficher le bilan.

FONCTIONNALITÉS INTÉGRÉES
- Sélection de la langue française ou mooré.
- Lecture des messages audio fournis.
- Présentation de la démarche et de son périmètre.
- Parcours guidé : une pièce par écran, sans réponse précochée.
- Réponses « Je l'ai » et « Il me manque ».
- Navigation précédente/suivante et correction des réponses.
- Résultat séparant les pièces manquantes et les éléments non confirmés.
- Repère du guichet, service, source, date de vérification et version du contenu.
- Avertissement en cas de fiche périmée.
- Options de test : simuler une fiche périmée ou un son manquant.
- Fonctionnement hors ligne après extraction du dossier.

PRÉCAUTIONS IMPORTANTES
Le manifeste de démonstration précise que la commune, le service, le guichet et les pièces sont fictifs. Les informations ne doivent pas être présentées comme des exigences administratives réelles. Le manifeste pilote est un gabarit à compléter et valider : il ne contient pas de données métier prêtes à publier.
Les fichiers audio mooré sont des voix de démonstration. Le dépôt Android indique qu'elles doivent être validées par un locuteur natif avant diffusion.
Cette version web est une adaptation de démonstration du parcours Android. Elle ne réalise aucune démarche auprès d'un service public et ne transmet aucune donnée.


MISE A JOUR — ASSISTANT VOCAL
- Bouton microphone pour dicter une question en français via SpeechRecognition / webkitSpeechRecognition si le navigateur le prend en charge.
- Zone de transcription modifiable avant envoi.
- Réponse de démonstration locale et lecture vocale via SpeechSynthesis.
- Saisie clavier disponible si la reconnaissance vocale n'est pas prise en charge.
- L'accès au microphone nécessite l'autorisation de l'utilisateur et généralement HTTPS ou localhost.
- La reconnaissance mooré n'est pas implémentée : l'interface l'indique et laisse la saisie clavier disponible.
- L'envoi ne contacte aucun serveur et ne fournit pas de réponse administrative réelle : la réponse affichée sert uniquement à démontrer le parcours.
