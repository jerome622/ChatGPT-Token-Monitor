# Installer Token Monitor dans l'appli de bureau Codex / ChatGPT (Windows)

Ça met le même bandeau que dans le navigateur directement dans l'appli (le `.exe`). Rien n'est modifié dans l'appli : elle est simplement lancée avec une option, et le bandeau lui est ajouté au démarrage.

## Ce qu'il faut avant
1. **L'appli Codex pour Windows** (Microsoft Store), déjà installée et connectée à ton compte.
2. **Node.js version 22 ou plus** : tape `node -v` dans PowerShell. Si la commande n'existe pas, installe Node depuis https://nodejs.org (version LTS).
3. **Ce dossier** : télécharge le dépôt (bouton vert « Code » → « Download ZIP ») et décompresse-le où tu veux, par exemple `C:\TokenMonitor`. Garde les fichiers ensemble dans ce dossier (`content.js`, `tokenizer.js`, `styles.css`, `manifest.json`, `injecteur.mjs`, `lancer-codex.ps1`).

## Installation (une seule fois) : créer le raccourci
Ouvre PowerShell **dans le dossier** (clic droit dans le dossier → « Ouvrir dans le terminal »), puis colle :

```powershell
$d = (Get-Location).Path
$exe = (Get-AppxPackage OpenAI.Codex).InstallLocation + "\app\ChatGPT.exe"
$l = (New-Object -ComObject WScript.Shell).CreateShortcut("$env:USERPROFILE\Desktop\Codex + Token Monitor.lnk")
$l.TargetPath = "powershell.exe"
$l.Arguments = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$d\lancer-codex.ps1`""
$l.IconLocation = "$exe,0"
$l.WorkingDirectory = $d
$l.Save()
```

Un raccourci **« Codex + Token Monitor »** apparaît sur le Bureau, avec l'icône de l'appli.

## Utilisation
1. **Ferme l'appli Codex** si elle est ouverte (le raccourci peut le faire pour toi, doucement, mais mieux vaut finir ce que tu faisais).
2. Double-clique sur **« Codex + Token Monitor »**.
3. L'appli s'ouvre. Ouvre une conversation : le bandeau apparaît **au-dessus de la zone de saisie**.

**Important :** il faut toujours lancer l'appli par ce raccourci. Avec l'icône normale de l'appli, le bandeau n'apparaît pas.

## Ce que tu vois
- Total exact de tokens, tes messages / les réponses, brouillon en cours.
- Jauge de la fenêtre (clic dessus pour changer la taille comparée), orange à 70 %, rouge à 90 %.
- Ligne **« Limite du mois Codex »** (lue dans les journaux de Codex, chiffres exacts).
- **« Tout compter »** : fait défiler la conversation toute seule pour compter tous les messages. **« Copier le résumé »** : copie les chiffres.

## Si ça ne marche pas
| Problème | Quoi faire |
|---|---|
| Rien ne se passe au double-clic | Vérifie `node -v` (22 ou plus) et que les fichiers sont tous dans le même dossier. |
| L'appli s'ouvre mais pas de bandeau | Attends 10 secondes et ouvre une conversation. Sinon ferme l'appli complètement (icône près de l'horloge aussi) et relance par le raccourci. |
| Le bandeau disparaît après une mise à jour de l'appli | Relance par le raccourci. Si ça ne revient pas, la page de l'appli a peut-être changé : clic sur « Token Monitor » dans le bandeau copie le plan de la page, à envoyer pour corriger. |
| « Appli Codex introuvable » | L'appli n'est pas installée depuis le Microsoft Store. |

## À savoir
- L'option utilisée ouvre un **port de contrôle sur ton PC seulement** (127.0.0.1:9222), pas sur le réseau. Il est fermé quand l'appli se ferme.
- Deux conversations très anciennes (page sans identifiant) qui ont le même titre peuvent se mélanger ; les conversations récentes ont chacune leur identifiant.
- Pour retirer : supprime le raccourci et le dossier. L'appli n'a jamais été modifiée.
- Testé le 07/12/2026 sur Windows 11 avec l'appli OpenAI.Codex 26.1201. Pas testé sur une autre machine.
