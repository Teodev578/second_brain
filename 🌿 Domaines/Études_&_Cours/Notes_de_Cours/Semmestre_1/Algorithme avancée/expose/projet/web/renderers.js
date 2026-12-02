(function () {
  "use strict";

  function esc(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function svgArrowDefs(idSuffix) {
    return (
      '<defs>' +
      `<marker id="arr-gray-${idSuffix}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"/></marker>` +
      `<marker id="arr-blue-${idSuffix}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/></marker>` +
      `<marker id="arr-green-${idSuffix}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#15803d"/></marker>` +
      `<marker id="arr-purple-${idSuffix}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#6d28d9"/></marker>` +
      `<marker id="arr-amber-${idSuffix}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706"/></marker>` +
      "</defs>"
    );
  }

  /* A.1 - Cache LRU */
  function renderA1(state) {
    const items = state.items || [];
    let chain = '<div class="chain-row"><span class="sentinel-pill">TÊTE (MRU)</span><span class="arrow-sep">⇄</span>';
    if (items.length === 0) {
      chain += '<span class="pill gray">Liste vide</span><span class="arrow-sep">⇄</span>';
    } else {
      items.forEach((it, idx) => {
        const isHi = it.numero === state.highlight_num;
        chain += `<div class="node-card ${isHi ? "green" : ""}">
          <div class="node-main">${esc(it.nom)}</div>
          <div class="node-sub">${esc(it.numero)}</div>
        </div>`;
        chain += '<span class="arrow-sep">⇄</span>';
      });
    }
    chain += '<span class="sentinel-pill">QUEUE (LRU)</span>';
    if (state.evicted) {
      chain += `<span class="arrow-sep">→</span><div class="node-card red">
        <div class="node-main">✗ ${esc(state.evicted.nom)}</div>
        <div class="node-sub">${esc(state.evicted.numero)} (évincé)</div>
      </div>`;
    }
    chain += "</div>";

    const rows = items.map((it, idx) => {
      const pos = idx === 0 ? '<span class="pill green">Tête (MRU)</span>' : idx === items.length - 1 ? '<span class="pill amber">Queue (LRU)</span>' : '<span class="pill blue">Milieu</span>';
      return `<tr><td class="mono">${esc(it.numero)}</td><td>Nœud(${esc(it.nom)})</td><td>${pos}</td></tr>`;
    }).join("");

    const hashPanel = `<div class="subpanel">
      <div class="subpanel-title">Table de hachage index (accès direct au nœud en O(1)) — ${items.length}/${state.capacite} places</div>
      ${items.length ? `<table class="data-table"><thead><tr><th>Numéro (clé)</th><th>Pointeur</th><th>Position</th></tr></thead><tbody>${rows}</tbody></table>` : '<div class="pill gray">Aucune entrée</div>'}
    </div>`;

    return chain + hashPanel;
  }

  /* A.2 - Liste circulaire */
  function renderA2(state) {
    const members = state.members || [];
    const n = members.length;
    const cx = 250, cy = 155, r = 108;
    const coords = members.map((_, i) => {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
      return { x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) };
    });

    let svg = `<div class="svg-wrap"><svg viewBox="0 0 500 315" width="500">${svgArrowDefs("a2")}`;
    // Flèches circulaires
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const p1 = coords[i], p2 = coords[j];
      const dx = p2.x - p1.x, dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist, uy = dy / dist;
      const x1 = p1.x + ux * 34, y1 = p1.y + uy * 22;
      const x2 = p2.x - ux * 36, y2 = p2.y - uy * 24;
      const isWrap = i === n - 1;
      const col = isWrap && state.wrapped ? "#6d28d9" : (isWrap ? "#9333ea" : "#64748b");
      const marker = isWrap ? "url(#arr-purple-a2)" : "url(#arr-gray-a2)";
      svg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${isWrap ? 3 : 2}" ${isWrap ? 'stroke-dasharray="6 4"' : ""} marker-end="${marker}" />`;
    }

    // Centre
    svg += `<circle cx="${cx}" cy="${cy}" r="48" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>`;
    svg += `<text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="13" font-weight="700" fill="#1d4ed8">${esc(state.mois)} · Tour ${state.tour}</text>`;
    svg += `<text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#15803d">${esc(state.cagnotte)}</text>`;

    // Nœuds
    members.forEach((nom, i) => {
      const c = coords[i];
      const active = i === state.active_idx;
      const fill = active ? "#fef3c7" : "#eff6ff";
      const stroke = active ? "#d97706" : "#1d4ed8";
      svg += `<rect x="${(c.x - 46).toFixed(1)}" y="${(c.y - 21).toFixed(1)}" width="92" height="42" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 3 : 2}"/>`;
      svg += `<text x="${c.x.toFixed(1)}" y="${(c.y + 4).toFixed(1)}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#162033">${active ? "★ " : ""}${esc(nom)}</text>`;
    });
    svg += "</svg></div>";
    return svg;
  }

  /* A.3 - Skip List */
  function renderA3(state) {
    if (state.mode === "scale") {
      const maxLog = 22;
      const rowsHtml = state.rows.map((r) => {
        const pct = Math.min(100, Math.round((r.levels / maxLog) * 100));
        return `<tr>
          <td><strong>${esc(r.label)}</strong></td>
          <td class="mono">${r.n.toLocaleString("fr-FR")}</td>
          <td class="mono"><strong>${r.levels}</strong></td>
          <td class="mono">${r.log2}</td>
          <td style="width:220px"><div style="background:#e2e8f0;border-radius:999px;height:12px;overflow:hidden"><div style="width:${pct}%;height:100%;background:#1d4ed8"></div></div></td>
        </tr>`;
      }).join("");
      return `<div class="subpanel">
        <div class="subpanel-title">Croissance logarithmique du nombre de niveaux (p = 1/2)</div>
        <table class="data-table"><thead><tr><th>Jeu de données</th><th>n éléments</th><th>Niveaux observés</th><th>log₂(n)</th><th>Échelle</th></tr></thead><tbody>${rowsHtml}</tbody></table>
      </div>`;
    }

    const keys = state.keys || [];
    const levels = state.levels || {};
    const pathSet = new Set((state.path || []).map((p) => `${p.level}:${p.val}`));
    const yMap = { 2: 55, 1: 135, 0: 215 };
    const xCols = { "-inf": 90 };
    keys.forEach((k, idx) => { xCols[String(k)] = 195 + idx * 82; });
    const xNil = 195 + keys.length * 82;

    let svg = `<div class="svg-wrap"><svg viewBox="0 0 770 275" width="770">${svgArrowDefs("a3")}`;

    // Guides verticaux pointillés
    keys.forEach((k) => {
      const x = xCols[String(k)];
      svg += `<line x1="${x}" y1="45" x2="${x}" y2="230" stroke="#e2e8f0" stroke-dasharray="4 4" stroke-width="1.5"/>`;
    });

    // Rails & nœuds par niveau
    [2, 1, 0].forEach((niv) => {
      const y = yMap[niv];
      const lbl = niv === 2 ? "Niv 2 (Express)" : niv === 1 ? "Niv 1 (Direct)" : "Niv 0 (Omnibus)";
      svg += `<text x="12" y="${y + 4}" font-size="12" font-weight="700" fill="#52627a">${lbl}</text>`;
      const present = levels[String(niv)] || [];
      const chain = ["-inf", ...present];

      for (let i = 0; i < chain.length; i++) {
        const cur = chain[i];
        const x1 = xCols[String(cur)] + 24;
        const x2 = i + 1 < chain.length ? xCols[String(chain[i + 1])] - 26 : xNil - 26;
        const inPath = pathSet.has(`${niv}:${cur}`) && i + 1 < chain.length && pathSet.has(`${niv}:${chain[i + 1]}`);
        svg += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${inPath ? "#15803d" : "#94a3b8"}" stroke-width="${inPath ? 3 : 1.5}" marker-end="${inPath ? "url(#arr-green-a3)" : "url(#arr-gray-a3)"}"/>`;
      }

      // Boîtes
      chain.forEach((val) => {
        const cx = xCols[String(val)];
        const isCur = state.cur_level === niv && String(state.cur_val) === String(val);
        const inPath = pathSet.has(`${niv}:${val}`);
        let fill = "#eff6ff", stroke = "#1d4ed8";
        if (val === "-inf") { fill = "#f1f5f9"; stroke = "#64748b"; }
        if (inPath) { fill = "#dcfce7"; stroke = "#15803d"; }
        if (isCur) {
          if (state.move === "missing") { fill = "#fee2e2"; stroke = "#b91c1c"; }
          else { fill = "#fef3c7"; stroke = "#d97706"; }
        }
        const label = val === "-inf" ? "TÊTE" : String(val);
        svg += `<rect x="${cx - 24}" y="${y - 16}" width="48" height="32" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="${isCur ? 3 : 1.8}"/>`;
        svg += `<text x="${cx}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#162033">${esc(label)}</text>`;
      });

      // NIL
      svg += `<rect x="${xNil - 22}" y="${y - 14}" width="44" height="28" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-dasharray="3 3"/>`;
      svg += `<text x="${xNil}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#64748b">NIL</text>`;
    });

    // Flèches de descente dans le chemin
    const path = state.path || [];
    for (let i = 1; i < path.length; i++) {
      const prev = path[i - 1], cur = path[i];
      if (prev.val === cur.val && prev.level > cur.level) {
        const x = xCols[String(cur.val)];
        svg += `<line x1="${x}" y1="${yMap[prev.level] + 18}" x2="${x}" y2="${yMap[cur.level] - 18}" stroke="#15803d" stroke-width="2.5" marker-end="url(#arr-green-a3)"/>`;
      }
    }

    if (state.target !== null && state.target !== undefined) {
      const badgeCol = state.result === true ? "#15803d" : state.result === false ? "#b91c1c" : "#1d4ed8";
      const badgeTxt = state.result === true ? `Cible ${state.target} : TROUVÉE` : state.result === false ? `Cible ${state.target} : ABSENTE` : `Recherche de : ${state.target}`;
      svg += `<text x="385" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="${badgeCol}">${esc(badgeTxt)}</text>`;
    }

    svg += "</svg></div>";
    return svg;
  }

  /* A.4 - Liste déroulée */
  function renderA4(state) {
    const blocks = state.blocks || [];
    const B = state.B || 4;
    const hiSet = new Set(state.highlight_blocks || []);

    let html = '<div class="chain-row" style="gap:12px">';
    blocks.forEach((vals, idx) => {
      const isHi = hiSet.has(idx);
      const borderCol = isHi ? "#d97706" : "#1d4ed8";
      const bgCol = isHi ? "#fffbeb" : "#eff6ff";
      const slots = [];
      for (let s = 0; s < B; s++) {
        if (s < vals.length) {
          const isNew = vals[s] === state.inserted && isHi;
          slots.push(`<span class="pill ${isNew ? "green" : "blue"}" style="min-width:34px;text-align:center">${esc(vals[s])}</span>`);
        } else {
          slots.push('<span class="pill gray" style="min-width:34px;text-align:center">_</span>');
        }
      }
      html += `<div style="border:2px solid ${borderCol};background:${bgCol};border-radius:10px;padding:10px 12px;min-width:190px">
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:8px;color:#52627a">
          <span>Minibus #${idx + 1}</span>
          <span class="mono">nb = ${vals.length}/${B}</span>
        </div>
        <div style="display:flex;gap:6px;justify-content:center">${slots.join("")}</div>
      </div>`;
      html += '<span class="arrow-sep">→</span>';
    });
    html += '<span class="sentinel-pill">NIL</span></div>';

    if (state.did_split) {
      html += '<div class="alert-box purple">Découpage (split) déclenché : le bloc plein de capacité 4 a été divisé en deux blocs consécutifs.</div>';
    }
    return html;
  }

  /* A.5 - Buffer circulaire */
  function renderA5(state) {
    const tab = state.tab || [];
    const N = state.N || 5;
    const cx = 175, cy = 145, r = 95;
    let svg = `<div class="two-col"><div><div class="svg-wrap"><svg viewBox="0 0 350 290" width="350">${svgArrowDefs("a5")}`;
    svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 4"/>`;
    svg += `<text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="13" font-weight="700" fill="#52627a">Occupation</text>`;
    svg += `<text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="16" font-weight="800" fill="${state.taille === N ? "#b91c1c" : "#15803d"}">${state.taille} / ${N}</text>`;

    for (let i = 0; i < N; i++) {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / N;
      const x = cx + r * Math.cos(ang);
      const y = cy + r * Math.sin(ang);
      const val = tab[i];
      const isT = i === state.tete;
      const isQ = i === state.queue;
      const isAct = i === state.active_idx;
      const fill = isAct ? "#fef3c7" : val ? "#eff6ff" : "#f8fafc";
      const stroke = isT ? "#15803d" : isQ ? "#6d28d9" : val ? "#1d4ed8" : "#cbd5e1";

      svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="28" fill="${fill}" stroke="${stroke}" stroke-width="${isT || isQ ? 3 : 2}"/>`;
      svg += `<text x="${x.toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="#64748b">idx ${i}</text>`;
      svg += `<text x="${x.toFixed(1)}" y="${(y + 11).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="800" fill="#162033">${esc(val ?? "_")}</text>`;

      if (isT || isQ) {
        const lx = cx + (r + 44) * Math.cos(ang);
        const ly = cy + (r + 44) * Math.sin(ang);
        const lbl = isT && isQ ? "TÊTE/QUEUE" : isT ? "TÊTE" : "QUEUE";
        const col = isT && !isQ ? "#15803d" : "#6d28d9";
        svg += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="${col}">${lbl}</text>`;
      }
    }
    svg += "</svg></div></div>";

    // Tableau linéaire synchronisé
    const cells = tab.map((v, i) => {
      const badges = [];
      if (i === state.tete) badges.push('<span class="pill green">TÊTE</span>');
      if (i === state.queue) badges.push('<span class="pill purple">QUEUE</span>');
      return `<td style="text-align:center;min-width:70px;background:${i === state.active_idx ? "#fef3c7" : "#fff"}">
        <div class="mono" style="font-size:11px;color:#64748b">idx ${i}</div>
        <div style="font-size:18px;font-weight:800;margin:4px 0">${esc(v ?? "_")}</div>
        <div>${badges.join(" ") || "&nbsp;"}</div>
      </td>`;
    }).join("");

    let right = `<div class="subpanel">
      <div class="subpanel-title">Représentation réelle en mémoire (tableau contigu de taille N = ${N})</div>
      <table class="data-table"><tbody><tr>${cells}</tr></tbody></table>
      <div style="margin-top:12px;display:flex;gap:12px;flex-wrap:wrap" class="mono">
        <span>tete = <strong>${state.tete}</strong></span>
        <span>queue = <strong>${state.queue}</strong></span>
        <span>taille = <strong>${state.taille}</strong></span>
      </div>`;
    if (state.error) {
      right += `<div class="alert-box red" style="margin-top:12px">✗ OverflowError : ${esc(state.error)}</div>`;
    }
    right += "</div></div>";
    return svg + right;
  }

  /* A.6 - Deque monotone */
  function renderA6(state) {
    const prix = state.prix || [];
    const maxP = Math.max(...prix);
    const barW = 54, gap = 16, baseY = 185, maxH = 135;
    const totalW = 40 + prix.length * (barW + gap);

    let svg = `<div class="svg-wrap"><svg viewBox="0 0 ${totalW} 225" width="${totalW}">`;
    // Cadre fenêtre glissante
    const wx = 20 + state.win_start * (barW + gap) - 6;
    const ww = (state.day_idx - state.win_start + 1) * (barW + gap) - gap + 12;
    svg += `<rect x="${wx}" y="22" width="${ww}" height="192" rx="10" fill="rgba(29, 78, 216, 0.08)" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="5 3"/>`;
    svg += `<text x="${wx + ww / 2}" y="15" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1d4ed8">Fenêtre (k = ${state.k})</text>`;

    prix.forEach((p, idx) => {
      const h = Math.round((p / maxP) * maxH);
      const x = 20 + idx * (barW + gap);
      const y = baseY - h;
      const inWin = idx >= state.win_start && idx <= state.day_idx;
      const isMax = idx === state.cur_max_idx;
      const isCur = idx === state.day_idx;
      let fill = inWin ? "#93c5fd" : "#e2e8f0";
      if (isCur) fill = "#fbbf24";
      if (isMax) fill = "#22c55e";

      svg += `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="6" fill="${fill}" stroke="${isMax ? "#15803d" : isCur ? "#b45309" : "#94a3b8"}" stroke-width="${isMax || isCur ? 2.5 : 1}"/>`;
      svg += `<text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="#162033">${p}</text>`;
      svg += `<text x="${x + barW / 2}" y="203" text-anchor="middle" font-size="12" font-weight="700" fill="#52627a">J${idx + 1}</text>`;
    });
    svg += "</svg></div>";

    const dqPills = (state.deque || []).map((idx, pos) =>
      `<span class="pill ${pos === 0 ? "green" : "blue"}">J${idx + 1} : ${prix[idx]} FCFA</span>`
    ).join(' <span class="arrow-sep">→</span> ');

    const info = `<div class="two-col">
      <div class="subpanel">
        <div class="subpanel-title">Deque monotone (prix décroissants)</div>
        <div class="chain-row" style="justify-content:flex-start"><span class="sentinel-pill">AVANT</span> ${dqPills} <span class="sentinel-pill">ARRIÈRE</span></div>
      </div>
      <div class="subpanel">
        <div class="subpanel-title">Maximums glissants calculés</div>
        <div class="mono" style="font-size:15px;font-weight:700">${state.results.length ? state.results.join("  ·  ") + " FCFA" : "(en attente du 3e jour)"}</div>
      </div>
    </div>`;
    return svg + info;
  }

  /* A.7 - Pile min et File à deux piles */
  function _stackHtml(title, items, accentClass, topHighlight) {
    const rev = [...items].reverse();
    const rows = rev.length
      ? rev.map((v, i) => `<div style="padding:8px 14px;border-radius:7px;border:2px solid ${i === 0 && topHighlight ? "#15803d" : "#cbd5e1"};background:${i === 0 && topHighlight ? "#dcfce7" : "#fff"};font-weight:800;text-align:center" class="mono">${esc(v)}${i === 0 ? "  ◀ sommet" : ""}</div>`).join("")
      : '<div class="pill gray" style="text-align:center">Pile vide</div>';
    return `<div class="subpanel" style="min-height:210px">
      <div class="subpanel-title"><span class="pill ${accentClass}">${esc(title)}</span></div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">${rows}</div>
    </div>`;
  }

  function renderA7(state) {
    if (state.kind === "pile_min") {
      return `<div class="two-col">
        ${_stackHtml("Pile principale", state.pile, "blue", false)}
        ${_stackHtml("Pile secondaire (Mins O(1))", state.mins, "green", true)}
      </div>
      <div class="alert-box green">Minimum actuel lu en O(1) : ${esc(state.current_min)} (sommet de la pile Mins)</div>`;
    }

    let html = `<div class="two-col">
      ${_stackHtml("Pile Entrée (ajouts LIFO)", state.entree, "amber", false)}
      ${_stackHtml("Pile Sortie (retraits FIFO)", state.sortie, "green", true)}
    </div>`;
    if (state.transferred) {
      html += '<div class="alert-box purple">⇄ Transfert Entrée → Sortie effectué : l’ordre des sacs est inversé, le plus ancien est désormais au sommet.</div>';
    }
    if (state.delivered) {
      html += `<div class="alert-box green">✓ Sac livré (FIFO) : ${esc(state.delivered)}</div>`;
    }
    return html;
  }

  /* A.8 - Tas binaire */
  function renderA8(state) {
    const heap = state.heap || [];
    const act = state.active_n ?? heap.length;
    const coords = [
      { x: 280, y: 40 },
      { x: 150, y: 112 },
      { x: 410, y: 112 },
      { x: 85, y: 184 },
      { x: 215, y: 184 },
      { x: 345, y: 184 },
      { x: 475, y: 184 },
    ];

    let svg = `<div class="svg-wrap"><svg viewBox="0 0 560 230" width="560">`;
    if (act > 0) {
      for (let i = 1; i < Math.min(act, 7); i++) {
        const pIdx = Math.floor((i - 1) / 2);
        svg += `<line x1="${coords[pIdx].x}" y1="${coords[pIdx].y}" x2="${coords[i].x}" y2="${coords[i].y}" stroke="#94a3b8" stroke-width="2"/>`;
      }
      if (state.swap_pair) {
        const [a, b] = state.swap_pair;
        if (a < coords.length && b < coords.length) {
          svg += `<line x1="${coords[a].x}" y1="${coords[a].y}" x2="${coords[b].x}" y2="${coords[b].y}" stroke="#d97706" stroke-width="3.5" stroke-dasharray="5 3"/>`;
        }
      }
      for (let i = 0; i < Math.min(act, 7); i++) {
        const c = coords[i];
        const isA = i === state.hi_a;
        const isB = i === state.hi_b;
        const isRoot = i === 0;
        let fill = "#eff6ff", stroke = "#1d4ed8";
        if (isRoot) { fill = "#dcfce7"; stroke = "#15803d"; }
        if (isB) { fill = "#dbeafe"; stroke = "#1d4ed8"; }
        if (isA) { fill = "#fef3c7"; stroke = "#d97706"; }
        svg += `<circle cx="${c.x}" cy="${c.y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="${isA || isB ? 3 : 2}"/>`;
        svg += `<text x="${c.x}" y="${c.y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#162033">${heap[i]}</text>`;
        svg += `<text x="${c.x}" y="${c.y + 34}" text-anchor="middle" font-size="10.5" fill="#64748b">idx ${i}</text>`;
      }
    } else {
      svg += '<text x="280" y="115" text-anchor="middle" font-size="15" font-weight="700" fill="#15803d">Tas vidé : le tableau ci-dessous est entièrement trié !</text>';
    }
    svg += "</svg></div>";

    const cells = heap.map((v, i) => {
      const isSorted = state.sorted_from !== null && i >= state.sorted_from;
      const isA = i === state.hi_a;
      const isB = i === state.hi_b;
      const bg = isSorted ? "#dcfce7" : isA ? "#fef3c7" : isB ? "#dbeafe" : "#fff";
      const tag = isSorted ? '<span class="pill green">trié</span>' : isA ? '<span class="pill amber">actif</span>' : isB ? '<span class="pill blue">comparé</span>' : "&nbsp;";
      return `<td style="text-align:center;min-width:64px;background:${bg}">
        <div class="mono" style="font-size:11px;color:#64748b">idx ${i}</div>
        <div style="font-size:17px;font-weight:800;margin:3px 0">${v}</div>
        <div>${tag}</div>
      </td>`;
    }).join("");

    return svg + `<div class="subpanel">
      <div class="subpanel-title">${esc(state.phase)} — Tableau implicite (${act} élément(s) dans le tas)</div>
      <table class="data-table"><tbody><tr>${cells}</tr></tbody></table>
    </div>`;
  }

  /* A.9 - Dijkstra Togo */
  function renderA9(state) {
    const pos = {
      Kara: { x: 255, y: 38 },
      Sokodé: { x: 255, y: 105 },
      Atakpamé: { x: 255, y: 175 },
      Kpalimé: { x: 95, y: 235 },
      Notsè: { x: 255, y: 245 },
      Tsévié: { x: 255, y: 315 },
      Tabligbo: { x: 420, y: 295 },
      Lomé: { x: 225, y: 385 },
      Aného: { x: 420, y: 385 },
    };
    const settled = new Set(state.settled || []);
    const frontier = new Set(state.frontier || []);

    let svg = `<div class="two-col"><div><div class="svg-wrap"><svg viewBox="0 0 515 430" width="515">`;
    (state.edges || []).forEach((e) => {
      const p1 = pos[e.u], p2 = pos[e.v];
      const bothSettled = settled.has(e.u) && settled.has(e.v);
      const isTreeEdge = state.prec && (state.prec[e.v] === e.u || state.prec[e.u] === e.v);
      const stroke = isTreeEdge ? "#15803d" : bothSettled ? "#94a3b8" : "#cbd5e1";
      svg += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="${isTreeEdge ? 3.5 : 2}"/>`;
      const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
      svg += `<rect x="${mx - 19}" y="${my - 10}" width="38" height="18" rx="4" fill="#ffffff" stroke="#e2e8f0"/>`;
      svg += `<text x="${mx}" y="${my + 3}" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">${e.w}</text>`;
    });

    (state.cities || []).forEach((c) => {
      const p = pos[c];
      const isAct = c === state.active;
      const isSet = settled.has(c);
      const isFront = frontier.has(c);
      let fill = "#f8fafc", stroke = "#94a3b8";
      if (isFront) { fill = "#dbeafe"; stroke = "#1d4ed8"; }
      if (isSet) { fill = "#dcfce7"; stroke = "#15803d"; }
      if (isAct) { fill = "#fef3c7"; stroke = "#d97706"; }

      const dVal = state.dist[c];
      const dTxt = dVal === null || dVal === undefined ? "∞" : `${dVal} km`;
      svg += `<rect x="${p.x - 48}" y="${p.y - 20}" width="96" height="40" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="${isAct ? 3 : 2}"/>`;
      svg += `<text x="${p.x}" y="${p.y - 2}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#162033">${esc(c)}</text>`;
      svg += `<text x="${p.x}" y="${p.y + 13}" text-anchor="middle" font-size="11" font-weight="700" fill="${dVal === null ? "#94a3b8" : "#15803d"}">${dTxt}</text>`;
    });
    svg += "</svg></div></div>";

    const heapBadges = (state.heap || []).length
      ? state.heap.map((hItem) => `<span class="pill blue">(${hItem.d} km, ${esc(hItem.city)})</span>`).join(" ")
      : '<span class="pill gray">Min-Heap vide</span>';

    const distRows = (state.cities || []).map((c) => {
      const dv = state.dist[c];
      const st = c === state.active ? '<span class="pill amber">actif</span>'
        : settled.has(c) ? '<span class="pill green">fixé</span>'
        : frontier.has(c) ? '<span class="pill blue">tas</span>'
        : '<span class="pill gray">∞</span>';
      return `<tr><td><strong>${esc(c)}</strong></td><td class="mono">${dv === null ? "∞" : dv + " km"}</td><td>${esc(state.prec[c] || "—")}</td><td>${st}</td></tr>`;
    }).join("");

    let right = `<div style="display:flex;flex-direction:column;gap:12px">
      <div class="subpanel"><div class="subpanel-title">Min-Heap (priorité par distance minimale)</div><div style="display:flex;gap:6px;flex-wrap:wrap">${heapBadges}</div></div>
      <div class="subpanel"><table class="data-table"><thead><tr><th>Ville</th><th>Dist.</th><th>Précédent</th><th>État</th></tr></thead><tbody>${distRows}</tbody></table></div>
    </div></div>`;

    if (state.final_routes) {
      const rRows = state.final_routes.map((r) => `<tr><td><strong>Lomé → ${esc(r.target)}</strong></td><td class="mono">${r.dist} km</td><td>${esc(r.path)}</td></tr>`).join("");
      right += `<div class="subpanel"><div class="subpanel-title">Itinéraires optimaux retenus par le script a9</div><table class="data-table"><thead><tr><th>Trajet</th><th>Distance</th><th>Chemin</th></tr></thead><tbody>${rRows}</tbody></table></div>`;
    }
    return svg + right;
  }

  /* A.10 - Collisions et Tombstone */
  function renderA10(state) {
    if (state.kind === "chaining") {
      const rows = (state.buckets || []).map((bucket, idx) => {
        const nodes = bucket.length
          ? bucket.map((v) => `<span class="pill ${bucket.length > 1 ? "green" : "blue"} mono">${v}</span>`).join(' <span class="arrow-sep">→</span> ')
          : '<span class="pill gray">NIL</span>';
        return `<div style="display:flex;align-items:center;gap:10px;padding:6px 0">
          <span class="sentinel-pill">idx ${idx}</span><span class="arrow-sep">→</span>${nodes}${bucket.length ? ' <span class="arrow-sep">→</span> <span class="pill gray">NIL</span>' : ""}
        </div>`;
      }).join("");
      return `<div class="subpanel"><div class="subpanel-title">Chaînage séparé (m = ${state.m}, h(k) = k mod 7)</div>${rows}</div>`;
    }

    const table = state.table || [];
    const probeSet = new Set(state.probed || state.probe_path || []);
    const cells = table.map((val, i) => {
      let bg = "#fff", badge = "&nbsp;", txt = val;
      if (val === "VIDE") { txt = "_"; }
      if (val === "SUPP") { bg = "#fee2e2"; badge = '<span class="pill red">tombstone</span>'; }
      else if (probeSet.has(i)) { bg = "#fef3c7"; badge = '<span class="pill amber">sondé</span>'; }
      if (state.kind === "open_insert" && i === state.placed_idx) { bg = "#dcfce7"; badge = '<span class="pill green">placé</span>'; }
      if (state.kind === "open_delete" && i === state.found_idx) { bg = "#dcfce7"; badge = '<span class="pill green">trouvé</span>'; }

      return `<td style="text-align:center;min-width:74px;background:${bg}">
        <div class="mono" style="font-size:11px;color:#64748b">idx ${i}</div>
        <div class="mono" style="font-size:16px;font-weight:800;margin:4px 0">${esc(txt)}</div>
        <div>${badge}</div>
      </td>`;
    }).join("");

    let out = `<div class="subpanel">
      <div class="subpanel-title">Adressage ouvert par sondage linéaire (m = 7)</div>
      <table class="data-table"><tbody><tr>${cells}</tr></tbody></table>
    </div>`;

    if (state.kind === "open_delete") {
      out += state.found_idx !== null
        ? `<div class="alert-box green">✓ rechercher(17) → TROUVÉ en idx ${state.found_idx} : le marqueur SUPP laisse passer la sonde jusqu'en case 4.</div>`
        : '<div class="alert-box red">✗ rechercher(17) → ABSENT (ERREUR !) : la sonde s’arrête sur VIDE en idx 3 et rate 17 en idx 4.</div>';
    }
    return out;
  }

  /* A.11 - dict, set & Rehashing */
  function renderA11(state) {
    if (state.kind === "dict_set") {
      const annRows = Object.entries(state.annuaire || {}).map(([k, v]) => {
        const hit = k === state.query_key;
        return `<tr style="background:${hit ? "#dcfce7" : "#fff"}"><td class="mono">${esc(k)}</td><td>${esc(v)}</td><td>${hit ? '<span class="pill green">◀ Clé trouvée en O(1)</span>' : ""}</td></tr>`;
      }).join("");
      const dobSet = new Set(state.doublons || []);
      const insBadges = (state.inscrits || []).map((n) => `<span class="pill ${dobSet.has(n) ? "red" : "blue"} mono">${esc(n)}</span>`).join(" ");
      return `<div class="two-col">
        <div class="subpanel"><div class="subpanel-title">1) Annuaire (dict Python)</div><table class="data-table"><thead><tr><th>Clé</th><th>Valeur</th><th>Accès</th></tr></thead><tbody>${annRows}</tbody></table></div>
        <div class="subpanel"><div class="subpanel-title">2) Détection des doublons en O(n) avec set</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${insBadges}</div><div>Doublons détectés : <strong class="mono" style="color:#b91c1c">${esc((state.doublons || []).join(", "))}</strong></div></div>
      </div>`;
    }

    const events = state.events || [];
    const s = state.summary;
    const w = 680, h = 210, padL = 55, padR = 20, padT = 20, padB = 34;
    const plotW = w - padL - padR, plotH = h - padT - padB;
    const yOf = (alpha) => padT + plotH * (1 - Math.min(1, alpha));

    let pts = `${padL},${yOf(0).toFixed(1)}`;
    events.forEach((ev, idx) => {
      const x = padL + ((idx + 1) / events.length) * plotW;
      pts += ` ${x.toFixed(1)},${yOf(ev.alpha_before).toFixed(1)} ${x.toFixed(1)},${yOf(ev.alpha_after).toFixed(1)}`;
    });

    const yThresh = yOf(0.75);
    let svg = `<div class="svg-wrap"><svg viewBox="0 0 ${w} ${h}" width="${w}">`;
    svg += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#94a3b8"/>`;
    svg += `<line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="#94a3b8"/>`;
    svg += `<line x1="${padL}" y1="${yThresh.toFixed(1)}" x2="${w - padR}" y2="${yThresh.toFixed(1)}" stroke="#b91c1c" stroke-dasharray="5 4" stroke-width="1.8"/>`;
    svg += `<text x="${padL - 8}" y="${(yThresh + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="700" fill="#b91c1c">0,75</text>`;
    svg += `<text x="${padL - 8}" y="${padT + 8}" text-anchor="end" font-size="11" fill="#64748b">1,00</text>`;
    svg += `<polyline fill="none" stroke="#1d4ed8" stroke-width="2.5" points="${pts}"/>`;
    svg += `<text x="${w / 2}" y="${h - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="#52627a">15 agrandissements successifs (m : 8 → ${s.final_m.toLocaleString("fr-FR")})</text>`;
    svg += "</svg></div>";

    const kpis = `<div class="two-col">
      <div class="subpanel"><div class="subpanel-title">Bilan sur ${s.n.toLocaleString("fr-FR")} insertions</div>
        <div class="mono" style="font-size:14px">Agrandissements : <strong>${s.agrandissements}</strong> · Réinsertions : <strong>${s.recopies.toLocaleString("fr-FR")}</strong> · Ratio : <strong style="color:#15803d">${s.ratio} / insertion</strong></div>
      </div>
      <div class="alert-box green">Doubler la capacité rend les réinsertions exponentiellement plus rares : complexité amortie en O(1).</div>
    </div>`;
    return svg + kpis;
  }

  window.RENDERERS = {
    a1: renderA1,
    a2: renderA2,
    a3: renderA3,
    a4: renderA4,
    a5: renderA5,
    a6: renderA6,
    a7: renderA7,
    a8: renderA8,
    a9: renderA9,
    a10: renderA10,
    a11: renderA11,
  };
})();
