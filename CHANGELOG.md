# Notes de mise à jour
## 1.12.0 — 07/12/2026 — Appli de bureau Codex / ChatGPT
- **Le bandeau marche maintenant dans l'appli de bureau Codex (Windows)**, avec les mêmes éléments que dans le navigateur : total exact, tes messages / réponses, deux jauges, alerte 70 % et 90 %, « Tout compter », « Copier le résumé ».
- Pas d'extension possible dans cette appli : `lancer-codex.ps1` la démarre avec un port de contrôle local (127.0.0.1:9222, rien d'ouvert sur le réseau) et `injecteur.mjs` (Node 22 ou plus) y dépose le bandeau. L'appli n'est pas modifiée. Raccourci conseillé vers `lancer-codex.ps1` ; lancée par son icône normale, l'appli n'a pas le bandeau.
- **Nouvelle ligne « Limite du mois Codex »** (jauge + date de renouvellement), lue dans les journaux `~/.codex/sessions` : chiffres de l'API, pas une estimation. Elle précise « d'après la dernière session enregistrée » si le dernier journal a plus d'une heure.
- **Chaque conversation a sa propre mémoire**, sur son identifiant propre : deux conversations de même titre ne se mélangent plus. Le nouveau chat et la page d'accueil restent à 0 et le bandeau s'y place au-dessus de la zone de saisie.
- Dans l'appli, la zone de saisie passe par-dessus la conversation : un espace est réservé en bas pour que la fin des messages ne passe pas sous le bandeau.
- Les conversations de type projet de l'appli (sans `data-response-body`) sont comptées, réponses comprises.
- Les anciennes conversations cachées dans la page ne sont plus relues ; 1,5 s d'attente au changement de conversation ; le total ne baisse plus si un tour est à moitié affiché.
- « Tout compter » remonte jusqu'en haut même quand l'appli recharge les anciens messages.
- **Le texte de diagnostic sous la jauge est retiré** (valable aussi dans le navigateur). Un clic sur « Token Monitor » copie toujours le plan de la page.
- La version s'affiche dans l'appli (avant : « v? »).
- Testé en vrai dans l'appli : 11 allers-retours nouveau chat / conversations, 2 messages envoyés en direct, « Tout compter » (16 tours = 2 447 tokens), brouillon, « Copier le résumé », bouton réduire. **Pas retesté** dans Firefox ni Edge pour cette version.

## 1.11.1 — 05/12/2026 — Nouveau chat à zéro
- **Sur « Nouveau chat », le bandeau affiche 0** (avant : il gardait les chiffres de l'ancienne conversation, ou comptait le texte d'accueil).
- On ne compte que les tours de la conversation de l'adresse actuelle ; la mémoire n'est plus partagée entre tous les nouveaux chats.
- Le diagnostic du bandeau commence par le début de l'adresse.
- Vérifié sur la vraie page Firefox : nouveau chat = 0, conversation = 19 tours (2 626 tokens), retour au nouveau chat = 0.
- **« Brouillon en cours » est à 0 sur une zone de saisie vide** (un retour à la ligne caché comptait pour 1).
- **Le bon écran est lu** : ChatGPT garde plusieurs pages cachées dans le document, l'extension lisait la première (souvent une ancienne conversation). Elle lit maintenant la page affichée : « Tes messages » et « Réponses » marchent dans toutes les conversations.
- Pendant le changement de conversation, le bandeau n'invente plus de chiffres : il attend la page.
- Test sur ta vraie page : les 12 conversations de la liste donnent chacune leurs chiffres (messages / réponses séparés), nouveau chat = 0, brouillon = 0.

## 1.11.0 — 05/12/2026 — Alerte, « Tout compter », « Copier le résumé »
- **Alerte de remplissage** : un message orange apparaît à 70 % de la fenêtre choisie, rouge à 90 % (« ouvre une nouvelle conversation »).
- **Deuxième jauge** : barre bleue (tes messages) et verte (réponses de ChatGPT), avec les pourcentages.
- **Bouton « Tout compter »** : fait défiler la conversation du haut vers le bas pour que ChatGPT charge tous les messages, puis revient en bas (ou où tu étais). Plus besoin de remonter à la main.
- **Bouton « Copier le résumé »** : copie dans le presse-papiers le total, tes messages, les réponses, le nombre de tours et le remplissage.
- Vérifié sur la vraie page ChatGPT dans Firefox (« Tout compter » : 18 → 19 tours, retour en bas) et sur des pages de test (60 tours, alertes à 68 % cachée / 91 % rouge).
- Non fait : estimation de coût en dollars (ne correspond pas à un abonnement Go).
- Chrome 158 refuse de charger une extension en ligne de commande : test automatique impossible. Seul Edge a été vérifié pour les navigateurs Chromium.
- Nouvelle photo de présentation.

## 1.10.8 — 05/12/2026 — Le bandeau retrouve sa place
- **Le bandeau est de nouveau dans la page, collé juste au-dessus de la zone de saisie** (sous la ligne « ChatGPT peut faire des erreurs »), centré, et il pousse la page au lieu de recouvrir les messages. C'était sa meilleure disposition (1.10.1).
- Il reste rapide au changement de conversation : remis en place en moins d'une seconde (le bon formulaire de saisie est choisi, voir 1.10.7).
- Secours : si le bandeau reste invisible plus de 3 s à cet endroit, il se fixe au-dessus de la zone de saisie.
- Vérifié sur la vraie page ChatGPT dans Firefox (rechargement et changement de conversation). Chrome/Edge : pas revérifié avec la vraie page.

## 1.10.7 — 05/12/2026 — Le bandeau reste en place
- **Le bandeau ne disparaît plus quand on change de conversation** : il est rattaché directement à la page (ChatGPT ne peut plus l'effacer) et se remet en place en moins d'une seconde.
- **Toujours au-dessus de la zone de saisie**, à sa largeur, au lieu d'être centré en bas de l'écran.
- Cause trouvée : ChatGPT garde d'anciens formulaires de saisie cachés ; l'extension choisit maintenant celui qui est visible.
- Le bandeau reste visible même si le calcul échoue (l'erreur s'affiche dans sa note).
- La note affiche une ligne de diagnostic `[composer=… -> ok …]` : utile si ChatGPT change sa mise en page.
- Vérifié sur la vraie page ChatGPT dans Firefox (changement de conversation compris). Chrome/Edge : pas revérifié avec la vraie page.

## 1.10.1 — 05/12/2026 — Tes messages / Réponses séparés
- **« Tes messages » et « Réponses » ne restent plus à 0** : ta bulle (`data-user-message-bubble`) et la réponse (`data-response-body`) sont comptées à part, tour par tour, et gardées en mémoire quand le tour sort de l'écran.
- **Total plus précis** : il ne compte plus les textes parasites de la page (titres cachés « Vous avez dit », date, boutons). Sur une conversation de test : 2 682 → 1 685 tokens.
- Mémoire des tours remise à zéro (nouveau format) : refaire défiler la conversation une fois.
- Le plan de diagnostic (clic sur « Token Monitor ») détaille maintenant 3 tours, avec le début de leur texte, pour retrouver les balises si ChatGPT change.
- Vérifié sur la vraie page ChatGPT dans Firefox. Pas encore revérifié sur Chrome/Edge avec la vraie page.

## 1.10.0 — 05/12/2026 — Tous navigateurs
- **Compatible Chrome, Edge, Brave, Opera et Vivaldi** en plus de Firefox : même code, même manifeste (Manifest V3).
- Vérifié : l'extension se charge et le bandeau s'affiche dans Edge (moteur Chrome) avec le comptage exact (« EXACT · O200K »).
- Nouvelle section « Navigateurs compatibles » et mode d'installation Chrome/Edge dans le README.
- Fichiers fournis dans la Release : `.zip` (Chrome et autres, à décompresser) et `.xpi` (Firefox).
- Inchangé : comptage, mémoire des tours, jauge.
- Limites : Safari non pris en charge ; Brave, Opera et Vivaldi non essayés un par un ; « Tes messages / Réponses » toujours à 0 sur la mise en page récente de ChatGPT.

## 1.9.1 — 05/12/2026
- Mémoire des tours déjà vus (ChatGPT retire de la page les messages hors écran) ; case « Tours comptés ».

## 1.9.0
- Détection par blocs de tours (`data-turn-key`) ; le comptage ne prend plus la zone de saisie.

## 1.8.x
- Tokenizer exact `o200k_base` (gpt-tokenizer 4.1.2), diagnostic de la page (bouton « Token Monitor »).
