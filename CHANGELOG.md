# Notes de mise à jour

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
