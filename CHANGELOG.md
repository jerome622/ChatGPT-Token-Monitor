# Notes de mise à jour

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
