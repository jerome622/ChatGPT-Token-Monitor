<div align="center">

# 🔢 ChatGPT Token Monitor

**Un bandeau dans la page ChatGPT qui compte les tokens de ta conversation, avec le vrai tokenizer.**

![Navigateurs](https://img.shields.io/badge/Firefox%20%7C%20Chrome%20%7C%20Edge%20%7C%20Brave%20%7C%20Opera%20%7C%20Vivaldi-compatible-ff7139?style=for-the-badge)
![Version](https://img.shields.io/badge/version-1.11.1-blue?style=for-the-badge)
![Tokenizer](https://img.shields.io/badge/tokenizer-o200k__base-10a37f?style=for-the-badge)

</div>

![Le bandeau dans la page ChatGPT](apercu-page.png)

*Le bandeau, en bas de la conversation, au-dessus de la zone de saisie (onglets, favoris et historique floutés).*

> [!NOTE]
> ## ℹ️ À savoir
> - **Ce n'est pas ton quota ChatGPT** : le chiffre compte seulement le texte affiché dans la page (ni prompt système, ni raisonnement caché, ni outils).
> - **Clique sur « Tout compter »** (ou fais défiler ta conversation une fois jusqu'en haut) : ChatGPT retire de la page les messages hors écran, l'extension ne compte que ceux qu'elle a vus.
> - **Pas de mise à jour automatique** : pour passer à une nouvelle version, retélécharge les fichiers, puis recharge l'extension (bouton « Actualiser »).
> - **Tout reste dans ton navigateur** : les totaux sont gardés en local (`localStorage`), rien n'est envoyé nulle part.
> - **Si ChatGPT change sa mise en page**, le comptage peut tomber à 0 : clique sur « Token Monitor » dans le bandeau pour enregistrer le plan de la page (`ctm-plan.txt`) et ouvre un ticket.

## ✨ Ce que ça fait

- **Comptage exact** du texte de la conversation, avec le tokenizer `o200k_base` (celui des modèles GPT-4o / GPT-5), intégré dans `tokenizer.js` ([gpt-tokenizer](https://github.com/niieani/gpt-tokenizer) 4.1.2, licence MIT).
- **Mémoire des tours** : ChatGPT retire de la page les messages loin de l'écran. L'extension garde les tokens de chaque tour déjà vu : fais défiler la conversation une fois et le total est complet.
- **Jauge de contexte** (clic : 8k, 16k, 32k, 128k, 200k), compteur du brouillon en cours, bandeau réductible.
- **Alerte de remplissage** : message orange à 70 % de la fenêtre choisie, rouge à 90 % (« ouvre une nouvelle conversation »).
- **Deuxième jauge** : une barre bleue / verte qui montre la part de tes messages et celle des réponses de ChatGPT.
- **Bouton « Tout compter »** : fait défiler la conversation tout seul pour compter tous les messages, puis te ramène où tu étais.
- **Bouton « Copier le résumé »** : copie le total, tes messages, les réponses, le nombre de tours et le remplissage.
- **Rien n'est envoyé nulle part**, aucune permission réseau.

## 🌐 Navigateurs compatibles

| Navigateur | Compatible | Comment |
|---|---|---|
| **Firefox** | ✅ | fichier `.xpi` ou dossier (essai temporaire) |
| **Chrome, Edge, Brave, Opera, Vivaldi** | ✅ | extension non empaquetée (reste installée) |
| Safari | ❌ | demande Xcode et un compte développeur Apple |

## 🚀 Installation

Télécharge le `.zip` ou le `.xpi` dans les [**Releases**](../../releases/latest) (ou **Code → Download ZIP**), puis décompresse.

### Chrome, Edge, Brave, Opera, Vivaldi
1. Ouvre la page des extensions : `chrome://extensions` (Edge : `edge://extensions`, Brave : `brave://extensions`, Opera : `opera://extensions`).
2. Active le **Mode développeur**.
3. Clique **Charger l'extension non empaquetée** et choisis le dossier décompressé (celui qui contient `manifest.json`).
4. Ouvre une conversation sur chatgpt.com : le bandeau apparaît. L'extension **reste installée** après la fermeture du navigateur (Chrome peut afficher un rappel « mode développeur » au démarrage).

### Firefox
1. `about:debugging` → **Ce Firefox** → **Charger un module complémentaire temporaire** → choisis `manifest.json`.
2. Ça dure **jusqu'à la fermeture de Firefox**. Pour une installation permanente, Firefox exige une extension signée par Mozilla (gratuit, « non listée ») : voir [`LISEZ-MOI.txt`](LISEZ-MOI.txt).

## ⚠️ Ce que le chiffre est, et n'est pas

- C'est le nombre **exact de tokens du texte affiché**. Il ne comprend ni le prompt système de ChatGPT, ni le raisonnement caché, ni les outils : ce **n'est pas ton quota réel**.
- « Tes messages » et « Réponses » sont séparés d'après les balises de la page ChatGPT actuelle (vérifié sur Firefox). Si ChatGPT change ses balises, ils peuvent retomber à 0 : le total reste affiché.
- Les tours jamais passés à l'écran ne sont pas comptés.
- Si le tokenizer ne se charge pas, l'extension passe en « APPROXIMATION » et l'indique.
- Testé sur Firefox 161 (utilisation réelle) et Edge (moteur Chrome, chargement et affichage du bandeau), Windows 11. Chrome, Brave, Opera et Vivaldi utilisent le même moteur que Edge mais n'ont pas été essayés un par un.

## 🔧 Modifier

Tout est dans `content.js` (détection des messages dans `scan()`, affichage dans `update()`). Le bouton « Token Monitor » du bandeau copie le plan de la page et enregistre `ctm-plan.txt` : utile quand ChatGPT change sa mise en page. Reconstruire le tokenizer : voir `LISEZ-MOI.txt`.

## 📝 Versions

Le détail de chaque version est dans [`CHANGELOG.md`](CHANGELOG.md) et dans les [Releases](../../releases).


- **1.11.1** : « Nouveau chat » affiche 0 au lieu des chiffres de l'ancienne conversation.
- **1.11.0** : alerte de remplissage, deuxième jauge toi / ChatGPT, boutons « Tout compter » et « Copier le résumé ».
- **1.10.8** : bandeau remis dans la page, collé au-dessus de la zone de saisie.
- **1.10.7** : le bandeau ne disparaît plus en changeant de conversation.
- **1.10.1** : « Tes messages » et « Réponses » enfin séparés ; total plus précis.
- **1.10.0** : compatible Chrome, Edge, Brave, Opera, Vivaldi.
- **1.9.1** : mémoire des tours déjà vus, case « Tours comptés ».
- **1.9.0** : détection par blocs de tours (`data-turn-key`).
- **1.8.x** : tokenizer exact, diagnostic de la page.

## Appli de bureau Codex / ChatGPT (Windows)

Même bandeau, directement dans l'appli (testé 06/12/2026, appli OpenAI.Codex 26.1201). Pas d'extension possible dans cette appli : `lancer-codex.ps1` la lance avec un port de contrôle local (127.0.0.1:9222, rien d'ouvert sur le réseau) et `injecteur.mjs` (Node) y injecte `tokenizer.js` + `content.js` + `styles.css`. Rien n'est modifié dans l'appli. Il faut Node 22 ou plus.
Double-clic sur le raccourci « Codex + Token Monitor » (à créer vers `lancer-codex.ps1`). Si l'appli est déjà ouverte sans le port, le lanceur la ferme et la relance.

La ligne « Limite du mois Codex » vient des journaux ~/.codex/sessions (chiffres de l'API), lus par injecteur.mjs. Elle indique « d'après la dernière session enregistrée » si le dernier journal a plus d'une heure.
