(() => {
  if (window.__ctm18) return;
  window.__ctm18 = true;
  document.getElementById("ctm-root")?.remove();

  const LIMITES = [8000, 16000, 32000, 128000, 200000];   // fenêtre de contexte à comparer (clic sur la jauge pour changer)
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem("ctm18-" + k)) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem("ctm18-" + k, JSON.stringify(v)); } catch {} };
  // Appli de bureau (adresse fixe app://…) : l'identifiant de la conversation (et le titre) viennent de la page, on le présente comme une adresse /c/<id>.
  const chemin = () => { if (location.protocol !== "app:") return location.pathname;
    const m = getMain(), at = (sel, a) => m.querySelector(sel)?.getAttribute(a);
    // 1) identifiant propre du fil (propre à chaque conversation) ; 2) ancien type de page : identifiant partagé, donc on y ajoute le titre ; 3) sinon « fil » + titre
    const fil = at("[data-above-composer-conversation-id]", "data-above-composer-conversation-id") || at("[data-response-update-thread]", "data-response-update-thread");
    if (fil) return "/c/" + fil.replace(/^chatgpt:/, "");   // sans « chatgpt: » : scan() compare cet id à celui de la page
    const id = at("[data-chatgpt-conversation-selection-target]", "data-chatgpt-conversation-selection-target") || ([...m.querySelectorAll("[data-turn-key]")].some(n => n.getClientRects().length) ? "fil" : "");
    return id ? "/c/" + id + "/" + document.title : "/"; };   // shortcut: sans identifiant propre, deux conversations de même titre se mélangent
  let collapsed = lire("collapsed", false), limite = lire("limite", 32000);

  const root = document.createElement("section");
  root.id = "ctm-root";
  root.innerHTML = `
    <div class="ctm-card">
      <div class="ctm-head"><span class="ctm-brand"><i></i><b>Token Monitor</b><small id="ctm-mode">CALCUL LOCAL</small></span><button id="ctm-toggle" aria-label="Réduire ou agrandir">−</button></div>
      <div class="ctm-stats">
        <div><small>Total visible estimé</small><strong id="ctm-total">…</strong><em id="ctm-range">calcul…</em></div>
        <div><small>Tes messages identifiés</small><strong id="ctm-user">…</strong></div>
        <div><small>Réponses identifiées</small><strong id="ctm-ai">…</strong></div>
        <div><small>Brouillon en cours</small><strong id="ctm-draft">…</strong></div>
        <div><small>Blocs affichés</small><strong id="ctm-count">…</strong></div>
        <div title="Clic : repartir de zéro pour cette conversation"><small>Tours comptés</small><strong id="ctm-seen">…</strong></div>
      </div>
      <div class="ctm-alerte" id="ctm-alerte" hidden></div>
      <div class="ctm-gauge" id="ctm-gauge" title="Cliquer pour changer la taille de fenêtre comparée"><div class="ctm-bar"><i id="ctm-fill"></i></div><small id="ctm-gtxt"></small></div>
      <div class="ctm-gauge2"><div class="ctm-bar ctm-split"><i id="ctm-fu"></i><i id="ctm-fa"></i></div><small id="ctm-g2txt"></small></div>
      <div class="ctm-gauge ctm-mois" id="ctm-moisbox" hidden><div class="ctm-bar"><i id="ctm-moisfill"></i></div><small id="ctm-moistxt"></small></div>
      <div class="ctm-note" id="ctm-note">Lecture de la conversation…</div>
      <div class="ctm-actions"><button id="ctm-tout" title="Fait défiler la conversation toute seule pour compter tous les messages, puis revient où tu étais">Tout compter</button><button id="ctm-copie" title="Copie un résumé des chiffres dans le presse-papiers">Copier le résumé</button></div>
    </div>`;
  const $ = id => root.querySelector("#" + id);
  const applique = () => { root.classList.toggle("ctm-collapsed", collapsed); $("ctm-toggle").textContent = collapsed ? "+" : "−"; };
  $("ctm-toggle").onclick = () => { collapsed = !collapsed; ecrire("collapsed", collapsed); applique(); };
  $("ctm-gauge").onclick = () => { limite = LIMITES[(LIMITES.indexOf(limite) + 1) % LIMITES.length]; ecrire("limite", limite); update(true); };
  applique();
  $("ctm-seen").parentElement.onclick = () => { ecrire("tours2-" + chemin(), {}); update(true); };
  // Diagnostic : un clic sur « Token Monitor » copie dans le presse-papiers le PLAN de la page (balises, classes, attributs data-*, longueur du texte),
  // jamais le texte lui-même. Sert à trouver les bons sélecteurs quand ChatGPT change sa mise en page.
  function plan() {
    const main = getMain(), out = [];
    const walk = (e, d) => {
      if (out.length > 700 || d > 30 || e.id === "ctm-root" || (d > 2 && !(e.innerText || "").length)) return;   // on saute les branches vides
      const own = [...e.childNodes].filter(n => n.nodeType === 3).reduce((s, n) => s + n.textContent.trim().length, 0);
      const data = [...e.attributes].filter(a => a.name.startsWith("data-")).map(a => a.name + "=" + a.value.replace(/\s+/g, "_").slice(0, 24)).join(" ");
      const cls = (typeof e.className === "string" ? e.className : "").trim().split(/\s+/).slice(0, 3).map(c => c.slice(0, 36)).join(".");
      out.push("  ".repeat(d) + e.tagName.toLowerCase() + (cls ? "." + cls : "") + (data ? " [" + data + "]" : "") + (own ? " txt=" + own : "") + " all=" + (e.innerText || "").length);
      for (const c of e.children) walk(c, d + 1);
    };
    walk(main, 0);
    // Détail complet des 3 premiers tours (tous les attributs + 25 premiers caractères du texte) : sert à trouver qui parle, utilisateur ou ChatGPT.
    const tours = [...main.querySelectorAll("[data-turn-key]")].slice(0, 3), det = ["", "== DETAIL DES TOURS =="];
    const w2 = (e, d) => {
      if (d > 14 || det.length > 400 || !(e.innerText || "").trim()) return;
      const at = [...e.attributes].filter(a => a.name !== "style" && a.name !== "class").map(a => a.name + "=" + a.value.replace(/\s+/g, "_").slice(0, 30)).join(" ");
      const cls = (typeof e.className === "string" ? e.className : "").trim().split(/\s+/).slice(0, 4).map(c => c.slice(0, 30)).join(".");
      const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(" ").slice(0, 25);
      det.push("  ".repeat(d) + e.tagName.toLowerCase() + (cls ? "." + cls : "") + (at ? " [" + at + "]" : "") + (own ? ' "' + own + '"' : "") + " all=" + (e.innerText || "").length);
      for (const c of e.children) w2(c, d + 1);
    };
    tours.forEach((n, i) => { det.push("-- tour " + (i + 1)); w2(n, 0); });
    return out.join("\n") + det.join("\n");
  }
  root.querySelector(".ctm-brand").onclick = async () => {
    const t = plan();
    try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); }
    try { const u = URL.createObjectURL(new Blob([t], { type: "text/plain" })), l = document.createElement("a"); l.href = u; l.download = "ctm-plan.txt"; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); } catch {}
    $("ctm-note").textContent = "Plan de la page copié et enregistré dans Téléchargements : ctm-plan.txt (" + t.split("\n").length + " lignes, avec le début de quelques messages).";
  };

  // ChatGPT garde parfois d'anciens formulaires de saisie cachés (0×0) en plus du vrai : on prend le premier qui est visible.
  // ChatGPT garde plusieurs <main> (anciennes pages cachées) : on prend celui qui est affiché
  const getMain = () => { const ms = [...document.querySelectorAll("main")]; return ms.find(m => m.getClientRects().length > 0 && getComputedStyle(m).visibility !== "hidden") || ms[0] || document.body; };
  const getComposer = () => {
    const tous = [...document.querySelectorAll('[data-testid="composer"], form:has(textarea), form:has([contenteditable="true"])')];
    const vrai = tous.find(e => { const r = e.getBoundingClientRect(); return r.width > 200 && r.height > 20; });
    if (vrai) return vrai;
    if (location.protocol !== "app:") return tous[0] || null;
    // Page d'accueil de l'appli de bureau : pas de <form>, seulement le champ ProseMirror ; la zone de saisie est son premier parent plus large
    let e = [...document.querySelectorAll(".ProseMirror")].find(p => p.getClientRects().length > 0); if (!e) return null;
    const w0 = e.getBoundingClientRect().width;
    let best = null;   // plus grand parent encore à peu près aussi large que le champ (la « pilule » avec ses boutons), sans prendre toute la page
    for (let i = 0; e && e !== document.body && i < 14; i++, e = e.parentElement) { const r = e.getBoundingClientRect(); if (!r.width) continue; if (r.width > w0 + 60 || r.height >= 300) break; if (r.height > 20) best = e; }
    return best;
  };
  // Zone de saisie réellement visible (pour le placement de secours) :
  // Rectangle visible de la zone de saisie : le formulaire peut être « display: contents » (rectangle vide), on part donc du champ de texte
  // et on remonte jusqu'au premier parent plus large (la « pilule » de saisie, avec ses boutons).
  let infoSaisie = "";
  function zoneSaisie() {
    const c = getComposer(); if (!c) { infoSaisie = "composer=aucun"; return null; }
    let e = c.querySelector("textarea, [contenteditable='true']") || c;
    const w0 = e.getBoundingClientRect().width, cr0 = c.getBoundingClientRect();
    infoSaisie = `composer=${c.tagName.toLowerCase()} ${Math.round(cr0.width)}x${Math.round(cr0.height)} champ=${e.tagName.toLowerCase()} w0=${Math.round(w0)}`;
    const chaine = [];
    for (let i = 0; e && e !== document.body && i < 14; i++, e = e.parentElement) {
      const r = e.getBoundingClientRect(); chaine.push(Math.round(r.width) + "x" + Math.round(r.height));
      if (r.width >= w0 + 40 && r.width > 300 && r.height > 20 && r.height < 300) { infoSaisie += " -> ok " + chaine.join(">"); return r; }
    }
    infoSaisie += " -> aucun parent : " + chaine.join(">"); return null;
  }
  // Placement voulu : DANS la page, juste avant la zone de saisie (le contenu est poussé vers le haut, rien n'est recouvert).
  // React peut effacer le bandeau quand on change de conversation : place() est rappelé toutes les 0,3 s et le remet.
  // Si, à cet endroit, il reste invisible plus de 3 s, on le fixe au-dessus de la zone de saisie (secours) pour cette conversation.
  const INLINE = ["left", "width", "max-width", "transform", "bottom"];
  let secours = false, invisibles = 0, cheminPlace = chemin();
  function place() {
    try {
      if (cheminPlace !== chemin()) { cheminPlace = chemin(); secours = false; invisibles = 0; }
      const c = getComposer(), S = (k, v) => root.style.setProperty(k, v, "important");
      if (c?.parentElement && !secours) {
        if (root.parentElement !== c.parentElement || root.nextElementSibling !== c) c.parentElement.insertBefore(root, c);
        root.classList.remove("ctm-fallback"); INLINE.forEach(k => root.style.removeProperty(k));
        const r = root.getBoundingClientRect();
        if (r.height < 20 || r.bottom < 0 || r.top > innerHeight) { invisibles = invisibles || Date.now(); if (Date.now() - invisibles > 3000) secours = true; } else invisibles = 0;
      }
      if (!c?.parentElement || secours) {
        if (root.parentElement !== document.body) document.body.appendChild(root);
        root.classList.add("ctm-fallback");
        const cr = zoneSaisie();
        if (cr && cr.width > 200 && cr.height > 20) { S("left", Math.round(cr.left) + "px"); S("width", Math.round(cr.width) + "px"); S("transform", "none"); S("max-width", "none"); S("bottom", Math.max(8, Math.round(innerHeight - cr.top + 8)) + "px"); }
        else INLINE.forEach(k => root.style.removeProperty(k));
      }
    } catch { if (!root.isConnected) document.body.appendChild(root); root.classList.add("ctm-fallback"); }
    reserve();
  }
  // Appli de bureau : la zone de saisie se superpose à la conversation (elle ne la pousse pas), donc on ajoute en bas de la zone qui défile
  // un espace égal à la hauteur du bandeau, pour que la fin des messages ne passe pas dessous.
  let defile = null;
  function reserve() {
    if (location.protocol !== "app:") return;
    let e = document.querySelector("[data-turn-key]");
    while (e && !/auto|scroll/.test(getComputedStyle(e).overflowY)) e = e.parentElement;
    if (defile && defile !== e) defile.style.removeProperty("padding-bottom");
    defile = e;
    if (e) e.style.setProperty("padding-bottom", (root.classList.contains("ctm-fallback") ? 0 : Math.round(root.getBoundingClientRect().height + 8)) + "px", "important");
  }
  const getText = e => (e.innerText || e.textContent || "").trim();
  const uniq = arr => { const s = new Set(); return arr.map(x => x.trim()).filter(x => x && !s.has(x) && s.add(x)); };

  function scan() {
    // Nouveau chat (adresse sans /c/) : pas encore de conversation, donc rien à compter (le texte d'accueil n'en fait pas partie)
    if (!/\/c\//.test(chemin())) return { users: [], ai: [], other: [], allText: "", count: 0, turns: [], method: "nouveau chat" };
    const main = getMain();
    const userNodes = [...main.querySelectorAll('[data-message-author-role="user"]')];
    const aiNodes = [...main.querySelectorAll('[data-message-author-role="assistant"]')];
    // Rôles exposés par la page : on s'y fie. Sinon, blocs « article » puis paragraphes, présentés comme non classés.
    if (userNodes.length || aiNodes.length) {
      const users = uniq(userNodes.map(getText)), ai = uniq(aiNodes.map(getText)), all = uniq([...users, ...ai]);
      return { users, ai, other: [], allText: all.join("\n"), count: all.length, method: "rôles HTML" };
    }
    // Autre mise en page : un attribut data-turn="user" / "assistant" sur chaque tour de conversation.
    const tu = [...main.querySelectorAll('[data-turn="user"]')], ta = [...main.querySelectorAll('[data-turn="assistant"]')];
    if (tu.length || ta.length) {
      const users = uniq(tu.map(getText)), ai = uniq(ta.map(getText)), all = uniq([...users, ...ai]);
      return { users, ai, other: [], allText: all.join("\n"), count: all.length, method: "tours data-turn" };
    }
    // Encore une autre mise en page : réponses en .markdown, messages de l'utilisateur en .whitespace-pre-wrap (hors .markdown).
    const md = [...main.querySelectorAll(".markdown")], pre = [...main.querySelectorAll(".whitespace-pre-wrap")].filter(e => !e.closest(".markdown") && !getComposer()?.contains(e));
    if (md.length) {   // seulement si les réponses sont trouvées : un seul message repéré ne doit pas faire oublier tout le reste
      const users = uniq(pre.map(getText)), ai = uniq(md.map(getText)), all = uniq([...users, ...ai]);
      return { users, ai, other: [], allText: all.join("\n"), count: all.length, method: "classes markdown / whitespace-pre-wrap" };
    }
    // ignore le composer, et les tours d'une AUTRE conversation que celle de l'adresse (ChatGPT garde l'ancienne dans la page) ; nouveau chat (« / ») = aucun tour
    const idConv = (chemin().match(/\/c\/([\w-]+)/) || [])[1];
    const hors = n => {
      if (getComposer()?.contains(n) || !idConv) return false;
      const c = n.closest("[data-chatgpt-conversation-selection-target]");
      return !c || (c.getAttribute("data-chatgpt-conversation-selection-target") || "").includes(idConv);
    };
    // ChatGPT actuel : un bloc [data-turn-key] par tour, mais la page ne garde monté que les tours proches de l'écran (virtualisation).
    // Appli de bureau : d'anciennes conversations restent dans la page, cachées (display:none) ; textContent lirait leur texte, on les écarte.
    const noeuds = [...main.querySelectorAll("[data-turn-key]")].filter(hors).filter(n => location.protocol !== "app:" || n.getClientRects().length > 0);
    // la page ne montre encore que les tours d'une autre conversation (changement en cours) : on n'invente rien, on attend
    if (!noeuds.length && main.querySelector("[data-turn-key]")) return { users: [], ai: [], other: [], allText: "", count: 0, turns: [], method: "chargement" };
    // Dans chaque tour : ta bulle = [data-user-message-bubble], la réponse = [data-response-body] (repérés sur le plan de la vraie page, 12/2026).
    const tours = noeuds.map(n => {
      const txt = sel => [...n.querySelectorAll(sel)].map(getText).filter(Boolean).join("\n");
      return { key: n.getAttribute("data-turn-key"), u: txt("[data-user-message-bubble]"), a: txt("[data-response-body]") || txt('[data-markdown-text-style="assistant-message"]'), all: getText(n) };
    }).filter(t => t.all);
    if (tours.length) return { users: tours.map(t => t.u).filter(Boolean), ai: tours.map(t => t.a).filter(Boolean), other: tours.filter(t => !t.u && !t.a).map(t => t.all),
      allText: tours.map(t => t.all).join("\n"), count: tours.length, turns: tours,
      method: "tours : tes messages et les réponses sont séparés ; les tours sortis de l'écran sont gardés en mémoire" };
    const blocks = uniq([...main.querySelectorAll('[data-testid^="conversation-turn"], article')].filter(hors).map(getText));
    if (blocks.length) return { users: [], ai: [], other: blocks, allText: blocks.join("\n"), count: blocks.length, method: "tours de conversation (rôles non exposés)" };
    // Dernier recours : tout le texte de la zone principale (hors zone de saisie et hors ce bandeau), compté comme un seul bloc non classé.
    const copie = main.cloneNode(true);
    copie.querySelectorAll("#ctm-root, form, [data-testid='composer'], script, style").forEach(n => n.remove());
    const tout = (copie.textContent || "").replace(/\s+/g, " ").trim();
    return { users: [], ai: [], other: tout ? [tout] : [], allText: tout, count: tout ? 1 : 0, method: "texte de la zone principale (rôles non exposés)" };
  }
  // Diagnostic : combien d'éléments chaque sélecteur trouve (affiché dans la note, pour comprendre une page qui change).
  const diag = () => { const m = getMain(), n = s => m.querySelectorAll(s).length;
    return `[${chemin().slice(0, 12)} ; ${secours ? "place de secours : " + infoSaisie : "place normale"} ; sélecteurs : rôle=${n("[data-message-author-role]")} tour=${n("[data-turn]")} testid=${n('[data-testid^="conversation-turn"]')} article=${n("article")} p=${n("p")} md=${n(".markdown")} pre=${n(".whitespace-pre-wrap")} msgid=${n("[data-message-id]")} h=${n("h1,h2,h3")}]`; };
  // Estimation façon BPE, sans le vrai tokenizer : un mot long se coupe en morceaux d'environ 4,5 lettres, un nombre en groupes de 3 chiffres,
  // chaque signe de ponctuation compte 1, les caractères non latins (chinois, etc.) comptent 1 chacun, un retour à la ligne compte un demi.
  const EXACT = typeof window.__ctmCount === "function";    // vrai tokenizer o200k_base (tokenizer.js), sinon approximation
  function estimate(s) {
    if (EXACT) { try { return s ? window.__ctmCount(s) : 0; } catch {} }
    let n = 0;
    for (const m of s.normalize("NFC").matchAll(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|\p{L}+|\p{N}{1,3}|\n|[^\s\p{L}\p{N}]/gu)) {
      const w = m[0];
      if (w === "\n") n += .5;
      else if (/^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]$/u.test(w)) n += 1;
      else if (/^\p{L}/u.test(w)) n += Math.max(1, Math.ceil(w.length / 4.5));
      else n += 1;
    }
    return Math.round(n);
  }
  const fmt = n => new Intl.NumberFormat("fr-FR").format(n);
  const brouillon = () => { const c = getComposer(); const e = c?.querySelector("textarea, [contenteditable='true']"); return e ? String(e.value ?? e.innerText ?? "").trim() : ""; };   // champ vide = un retour à la ligne caché : on le retire

  let derniere = "", dernier = null;
  let cheminStable = null, cheminDepuis = 0;
  function update(force) {
    place();
    // Appli de bureau : en changeant de conversation, la page garde un instant les messages de l'ancienne. On attend 1,5 s sans changement
    // avant de compter, sinon ces messages seraient mémorisés dans la nouvelle conversation.
    if (location.protocol === "app:") {
      const ch = chemin();
      if (ch !== cheminStable) { cheminStable = ch; cheminDepuis = Date.now(); }
      if (Date.now() - cheminDepuis < 1500) { $("ctm-note").textContent = "Chargement de la conversation…"; setTimeout(() => sur(true), 1600 - (Date.now() - cheminDepuis)); return; }
    }
    const d = scan(), draft = brouillon();
    const cle = d.allText.length + "|" + d.count + "|" + draft.length + "|" + limite + "|" + d.allText.slice(-40);
    if (!force && cle === derniere) return;      // rien n'a changé : pas de recalcul
    derniere = cle;
    const nu = estimate(d.users.join("\n")), na = estimate(d.ai.join("\n"));
    let total = d.other.length ? estimate(d.allText) : nu + na, vus = d.count, mu = nu, ma = na;
    // ChatGPT ne garde dans la page que les tours proches de l'écran : on mémorise les tokens de chaque tour déjà vu (par conversation),
    // le total est la somme de tous les tours vus. Faire défiler la conversation une fois suffit pour tout compter.
    if (d.turns) {
      const cleMem = "tours2-" + chemin(), enConv = /\/c\//.test(chemin());
      if (!enConv) try { localStorage.removeItem("ctm18-" + cleMem); } catch {}   // nouveau chat : l'adresse « / » est commune à tous, on ne garde rien
      const mem = enConv ? lire(cleMem, {}) : {};
      // par tour : tokens de ton message (u), de la réponse (a), et du reste (o) quand le tour n'a ni l'un ni l'autre
      for (const t of d.turns) if (t.key) { const p = mem[t.key] || { u: 0, a: 0, o: 0 }, n = { u: estimate(t.u), a: estimate(t.a), o: t.u || t.a ? 0 : estimate(t.all) };   // jamais moins que ce qu'on a déjà vu : un tour à moitié affiché ne doit pas faire baisser le total
        mem[t.key] = { u: Math.max(p.u, n.u), a: Math.max(p.a, n.a), o: Math.max(p.o, n.o) }; }
      if (enConv) ecrire(cleMem, mem);
      const v = Object.values(mem), som = k => v.reduce((s, x) => s + x[k], 0);
      mu = som("u"); ma = som("a"); total = mu + ma + som("o"); vus = v.length;
    }
    $("ctm-seen").textContent = fmt(vus);
    $("ctm-total").textContent = fmt(total);
    $("ctm-user").textContent = fmt(mu);
    $("ctm-ai").textContent = fmt(ma);
    $("ctm-draft").textContent = fmt(estimate(draft));
    $("ctm-count").textContent = fmt(d.count);
    const ver = window.__ctmVersion || (globalThis.browser || globalThis.chrome)?.runtime?.getManifest?.().version || "?";
    $("ctm-mode").textContent = (EXACT ? "EXACT · O200K" : "APPROXIMATION") + " · v" + ver;
    $("ctm-range").textContent = EXACT ? (d.turns ? "tours déjà affichés" : "texte visible seulement") : `fourchette indicative : ${fmt(Math.round(total * .85))}–${fmt(Math.round(total * 1.15))}`;
    const pct = Math.min(100, (total + estimate(draft)) / limite * 100);
    const f = $("ctm-fill"); f.style.width = pct.toFixed(1) + "%"; f.className = pct >= 90 ? "hot" : pct >= 70 ? "warn" : "";
    $("ctm-gtxt").textContent = `${pct.toFixed(1)} % d'une fenêtre de ${fmt(limite)} tokens (clic pour changer)`;
    const al = $("ctm-alerte");   // alerte de remplissage
    al.hidden = pct < 70; al.className = "ctm-alerte " + (pct >= 90 ? "hot" : "warn");
    al.textContent = pct >= 90 ? "Conversation presque pleine : ouvre-en une nouvelle." : `Conversation bien remplie (${pct.toFixed(0)} %) : pense à en ouvrir une nouvelle bientôt.`;
    const pu = mu + ma ? mu / (mu + ma) * 100 : 0;   // part de tes messages / des réponses
    $("ctm-fu").style.width = pu.toFixed(1) + "%"; $("ctm-fa").style.width = (mu + ma ? 100 - pu : 0).toFixed(1) + "%";
    $("ctm-g2txt").textContent = mu + ma ? `Toi ${pu.toFixed(0)} % · ChatGPT ${(100 - pu).toFixed(0)} %` : "";
    dernier = { total, mu, ma, vus, pct, brouillon: estimate(draft) };
    $("ctm-note").textContent = d.count
      ? (EXACT ? "" : "Approximation : le tokenizer n'est pas chargé.")   // le diagnostic détaillé n'est plus affiché : clic sur « Token Monitor » pour copier le plan de la page
      : /\/c\//.test(chemin()) ? (d.method === "chargement" ? "Chargement de la conversation…" : "Aucun texte détecté. Vérification des sélecteurs nécessaire.") : "Nouveau chat : rien à compter pour l'instant.";
  }
  // Limite du mois Codex : le script de lancement (injecteur.mjs) lit les journaux ~/.codex/sessions et dépose le résultat dans window.__ctmCodex.
  function moisMaj() {
    const m = window.__ctmCodex, box = $("ctm-moisbox");
    box.hidden = !m || m.mois == null;
    if (box.hidden) return;
    const f = $("ctm-moisfill"); f.style.width = Math.min(100, m.mois).toFixed(1) + "%"; f.className = m.mois >= 90 ? "hot" : m.mois >= 70 ? "warn" : "";
    $("ctm-moistxt").textContent = `Limite du mois Codex : ${m.mois.toFixed(0)} % utilisés` + (m.fin ? ` · se renouvelle le ${new Date(m.fin * 1000).toLocaleDateString("fr-FR")}` : "") + (m.vieux ? " · d'après la dernière session enregistrée" : "");
  }
  setInterval(moisMaj, 2000);
  let timer;
  // une erreur dans le calcul ne doit pas faire disparaître le bandeau : on l'affiche dans la note et on garde le bandeau en place
  const sur = (force) => { try { update(force); } catch (e) { place(); try { $("ctm-note").textContent = "Erreur : " + (e && e.message); } catch {} } };
  const pause = ms => new Promise(r => setTimeout(r, ms));
  const copier = async txt => { try { await navigator.clipboard.writeText(txt); } catch { const a = document.createElement("textarea"); a.value = txt; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } };
  $("ctm-copie").onclick = async () => {
    if (!dernier) return;
    const ver = window.__ctmVersion || (globalThis.browser || globalThis.chrome)?.runtime?.getManifest?.().version || "?";
    await copier(`Token Monitor v${ver} (tokenizer o200k_base, texte vu dans la page)
Total : ${fmt(dernier.total)} tokens
Tes messages : ${fmt(dernier.mu)}
Réponses : ${fmt(dernier.ma)}
Tours comptés : ${dernier.vus}
Remplissage : ${dernier.pct.toFixed(1)} % d'une fenêtre de ${fmt(limite)} tokens`);
    $("ctm-note").textContent = "Résumé copié dans le presse-papiers.";
  };
  // « Tout compter » : fait défiler la conversation du haut vers le bas (ChatGPT ne garde que les messages proches de l'écran), puis revient où on était.
  let enCours = false;
  $("ctm-tout").onclick = async () => {
    if (enCours) return; enCours = true;
    const b = $("ctm-tout"), txt = b.textContent;
    try {
      let s = getMain().querySelector("[data-turn-key]")?.parentElement;
      while (s && s !== document.body && !(s.scrollHeight > s.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
      if (!s || s === document.body) { $("ctm-note").textContent = "Impossible de trouver la zone de défilement de la conversation."; return; }
      const depart = s.scrollTop, enBas = s.scrollHeight - s.scrollTop - s.clientHeight < 80;   // les hauteurs changent pendant le défilement : si on était en bas, on revient en bas
      // l'appli de bureau recharge les anciens messages quand on arrive en haut et la page recule un peu : on remonte jusqu'à ce que la hauteur ne bouge plus
      for (let i = 0, h = -1; i < 30; i++) { s.scrollTo({ top: 0, behavior: "instant" }); await pause(700); if (s.scrollTop < 2 && s.scrollHeight === h) break; h = s.scrollHeight; }
      for (let i = 0; i < 500; i++) {
        b.textContent = "Comptage… " + dernier?.vus + " tours";
        const avant = s.scrollTop; s.scrollTo({ top: avant + s.clientHeight * 0.7, behavior: "instant" }); await pause(350); sur(true);
        if (Math.abs(s.scrollTop - avant) < 2) break;   // bas atteint
      }
      s.scrollTo({ top: enBas ? s.scrollHeight : depart, behavior: "instant" }); await pause(300); if (enBas) { s.scrollTo({ top: s.scrollHeight, behavior: "instant" }); await pause(300); } sur(true);
    } finally { enCours = false; b.textContent = txt; }
  };
  new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(sur, 450); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(sur, 250); }, true);
  sur(true); setInterval(sur, 4000);
  let cheminVu = chemin();
  setInterval(() => { place(); if (cheminVu !== chemin()) { cheminVu = chemin(); sur(true); } }, 300);   // recalage + changement de conversation
  addEventListener("resize", place); addEventListener("scroll", place, true);
})();
