<div align="center">

# 🔢 ChatGPT Token Monitor

**Un bandeau dans la page ChatGPT qui compte les tokens de ta conversation, avec le vrai tokenizer.**

![Firefox](https://img.shields.io/badge/Firefox-extension-ff7139?style=for-the-badge)
![Version](https://img.shields.io/badge/version-1.9.1-blue?style=for-the-badge)
![Tokenizer](https://img.shields.io/badge/tokenizer-o200k__base-10a37f?style=for-the-badge)

</div>

![Le bandeau dans la page ChatGPT](apercu-page.png)

*Le bandeau, en bas de la conversation, au-dessus de la zone de saisie (onglets, favoris et historique floutés).*

## ✨ Ce que ça fait

- **Comptage exact** du texte de la conversation, avec le tokenizer `o200k_base` (celui des modèles GPT-4o / GPT-5), intégré dans `tokenizer.js` ([gpt-tokenizer](https://github.com/niieani/gpt-tokenizer) 4.1.2, licence MIT).
- **Mémoire des tours** : ChatGPT retire de la page les messages loin de l'écran. L'extension garde les tokens de chaque tour déjà vu : fais défiler la conversation une fois et le total est complet.
- **Jauge de contexte** (clic : 8k, 16k, 32k, 128k, 200k), compteur du brouillon en cours, bandeau réductible.
- **Rien n'est envoyé nulle part**, aucune permission réseau.

## 🚀 Installation (essai, jusqu'à la fermeture de Firefox)

1. Télécharge ce dépôt (**Code → Download ZIP**) et décompresse-le.
2. Dans Firefox : `about:debugging` → **Ce Firefox** → **Charger un module complémentaire temporaire** → choisis `manifest.json`.
3. Ouvre une conversation sur chatgpt.com : le bandeau apparaît.

Pour une installation **permanente**, Firefox exige une extension signée par Mozilla (gratuit, « non listée ») : la procédure est dans [`LISEZ-MOI.txt`](LISEZ-MOI.txt).

## ⚠️ Ce que le chiffre est, et n'est pas

- C'est le nombre **exact de tokens du texte affiché**. Il ne comprend ni le prompt système de ChatGPT, ni le raisonnement caché, ni les outils : ce **n'est pas ton quota réel**.
- Sur la mise en page récente de ChatGPT, **« Tes messages » et « Réponses » restent à 0** : la page ne dit pas qui a écrit quoi. Seul le total est fiable.
- Les tours jamais passés à l'écran ne sont pas comptés.
- Si le tokenizer ne se charge pas, l'extension passe en « APPROXIMATION » et l'indique.
- Testé seulement sur Firefox 161, Windows 11.

## 🔧 Modifier

Tout est dans `content.js` (détection des messages dans `scan()`, affichage dans `update()`). Le bouton « Token Monitor » du bandeau copie le plan de la page et enregistre `ctm-plan.txt` : utile quand ChatGPT change sa mise en page. Reconstruire le tokenizer : voir `LISEZ-MOI.txt`.

## 📝 Versions

- **1.9.1** : mémoire des tours déjà vus, case « Tours comptés ».
- **1.9.0** : détection par blocs de tours (`data-turn-key`).
- **1.8.x** : tokenizer exact, diagnostic de la page.
