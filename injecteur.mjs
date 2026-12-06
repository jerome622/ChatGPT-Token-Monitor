// Met Token Monitor dans l'appli de bureau Codex/ChatGPT (Electron) sans la modifier :
// l'appli est lancée avec --remote-debugging-port, ce script y injecte tokenizer.js + content.js + styles.css.
// Reste ouvert tant que l'appli tourne (l'injection est perdue quand ce script s'arrête).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.argv[2] || 9222);
const lire = (f) => fs.readFileSync(path.join(dir, f), "utf8");
const source = `window.__ctmVersion=${JSON.stringify(JSON.parse(lire("manifest.json")).version)};(function(){function go(){
  if(!document.body){return setTimeout(go,100)}
  if(!document.getElementById("ctm-style")){var s=document.createElement("style");s.id="ctm-style";s.textContent=${JSON.stringify(lire("styles.css"))};document.head.appendChild(s)}
  ${lire("tokenizer.js")}
  ;${lire("content.js")}
}
go()})();`;

const version = JSON.parse(lire("manifest.json")).version;

// Limite du mois : dernier événement token_count du journal Codex le plus récent (chiffres de l'API, pas une estimation)
function limiteMois() {
  const racine = path.join(os.homedir(), ".codex", "sessions");
  let meilleur = null;
  const marche = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) marche(p);
    else if (/^rollout-.*\.jsonl$/.test(e.name)) { const m = fs.statSync(p).mtimeMs; if (!meilleur || m > meilleur.m) meilleur = { p, m }; } } };
  try { marche(racine); } catch { return null; }
  if (!meilleur) return null;
  const fd = fs.openSync(meilleur.p, "r"), taille = fs.fstatSync(fd).size, n = Math.min(taille, 262144), buf = Buffer.alloc(n);
  fs.readSync(fd, buf, 0, n, taille - n); fs.closeSync(fd);
  for (const l of buf.toString("utf8").split("\n").reverse()) {
    if (!l.includes('"token_count"')) continue;
    try { const pr = JSON.parse(l).payload?.rate_limits?.primary;
      if (pr) return { mois: pr.used_percent, fin: pr.resets_at, vieux: Date.now() - meilleur.m > 3600e3 }; } catch {}   // 1re ligne coupée : on ignore
  }
  return null;
}

const ouverts = new Set();
setInterval(() => {
  const m = limiteMois(), expr = `window.__ctmVersion=${JSON.stringify(version)};window.__ctmCodex=${JSON.stringify(m)}`;
  for (const ws of ouverts) try { ws.send(JSON.stringify({ id: 9999, method: "Runtime.evaluate", params: { expression: expr } })); } catch {}
}, 2000);

const faits = new Set();
async function injecte(cible) {
  const ws = new WebSocket(cible.webSocketDebuggerUrl);
  await new Promise((r, e) => { ws.onopen = r; ws.onerror = e; });
  let n = 0;
  const envoie = (method, params = {}) => ws.send(JSON.stringify({ id: ++n, method, params }));
  envoie("Page.enable");
  envoie("Page.addScriptToEvaluateOnNewDocument", { source });
  envoie("Runtime.evaluate", { expression: source });
  ouverts.add(ws);
  ws.onclose = () => { faits.delete(cible.id); ouverts.delete(ws); };
}

let ratees = 0;
for (;;) {
  try {
    const liste = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
    ratees = 0;
    for (const c of liste) if (c.type === "page" && c.url.startsWith("app:") && !faits.has(c.id)) { faits.add(c.id); await injecte(c).catch(() => faits.delete(c.id)); }
  } catch { if (++ratees > 5) process.exit(0); }   // appli fermée : on s'arrête
  await new Promise((r) => setTimeout(r, 3000));
}
