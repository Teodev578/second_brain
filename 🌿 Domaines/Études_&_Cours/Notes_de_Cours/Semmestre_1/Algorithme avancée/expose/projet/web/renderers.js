(function () {
  "use strict";

  const T = {
    ink: "#171614",
    ink2: "#57534E",
    ink3: "#78716C",
    paper: "#FCFBF8",
    bg: "#F6F4EF",
    subtle: "#F2EFE9",
    rule: "#DDD8CC",
    ruleStrong: "#C5BEB0",

    blue: "#1E4E79",
    blueSoft: "#EAF1F7",
    blueLine: "#A6C0D7",

    green: "#1F6B48",
    greenSoft: "#E9F3EE",
    greenLine: "#A4CCB7",

    amber: "#A65D0E",
    amberSoft: "#FAF1E2",
    amberLine: "#E0BD8B",

    red: "#A63232",
    redSoft: "#F9EAEA",
    redLine: "#DEA9A9",

    purple: "#5E408E",
    purpleSoft: "#F0EBF7",
    purpleLine: "#C2B2DB",

    fontSans: '"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontMono: '"IBM Plex Mono", "Fira Code", ui-monospace, SFMono-Regular, monospace',
  };

  function esc(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function svgArrowDefs(idSuffix) {
    return (
      "<defs>" +
      `<marker id="arr-gray-${idSuffix}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${T.ink3}"/></marker>` +
      `<marker id="arr-blue-${idSuffix}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${T.blue}"/></marker>` +
      `<marker id="arr-green-${idSuffix}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${T.green}"/></marker>` +
      `<marker id="arr-purple-${idSuffix}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${T.purple}"/></marker>` +
      `<marker id="arr-amber-${idSuffix}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${T.amber}"/></marker>` +
      "</defs>"
    );
  }

  function prefersReducedMotion() {
    return (
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function getAnimMs() {
    if (typeof document === "undefined") return 420;
    const raw = getComputedStyle(document.documentElement).getPropertyValue("--anim-ms").trim();
    const val = parseInt(raw, 10);
    return Number.isFinite(val) && val > 0 ? val : 420;
  }

  /* Animation FLIP générique pour listes, blocs, piles et tables */
  function animateFlipInContainer(container, mutateFn) {
    const canAnimate = !prefersReducedMotion() && typeof requestAnimationFrame === "function";
    const oldRects = new Map();
    if (canAnimate) {
      container.querySelectorAll("[data-flip-id]").forEach((el) => {
        oldRects.set(el.dataset.flipId, el.getBoundingClientRect());
      });
    }

    mutateFn();

    if (!canAnimate) return;
    const animMs = getAnimMs();
    const enterItems = [];
    const moveItems = [];

    container.querySelectorAll("[data-flip-id]").forEach((el) => {
      const id = el.dataset.flipId;
      const newRect = el.getBoundingClientRect();
      const oldRect = oldRects.get(id);
      if (!oldRect) {
        el.style.transition = "none";
        el.style.opacity = "0";
        el.style.transform = "translateY(-10px) scale(0.95)";
        enterItems.push(el);
      } else {
        const dx = oldRect.left - newRect.left;
        const dy = oldRect.top - newRect.top;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          el.style.transition = "none";
          el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
          moveItems.push(el);
        }
      }
    });

    if (enterItems.length === 0 && moveItems.length === 0) return;

    requestAnimationFrame(() => {
      void container.offsetWidth;
      const trans = `transform ${animMs}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(animMs * 0.75)}ms ease`;
      [...moveItems, ...enterItems].forEach((el) => {
        el.style.transition = trans;
        el.style.transform = "none";
        el.style.opacity = "1";
        const cleanup = () => {
          el.style.transition = "";
          el.style.transform = "";
          el.style.opacity = "";
          el.removeEventListener("transitionend", cleanup);
        };
        el.addEventListener("transitionend", cleanup, { once: true });
      });
    });
  }

  function renderWithFlip(stageEl, html, modeKey) {
    const sameMode = stageEl.dataset.stageMode === modeKey;
    if (!sameMode) {
      stageEl.dataset.stageMode = modeKey;
      stageEl.innerHTML = html;
      return;
    }
    animateFlipInContainer(stageEl, () => {
      stageEl.innerHTML = html;
    });
  }

  function triggerValPop(el) {
    if (!el || prefersReducedMotion()) return;
    el.classList.remove("val-pop");
    void el.offsetWidth;
    el.classList.add("val-pop");
  }

  /* =====================================================================
     A.1 - Cache LRU (avec data-flip-id pour glissement réel des contacts)
     ===================================================================== */
  function renderA1(state) {
    const items = state.items || [];
    let chain =
      '<div class="chain-row"><span class="sentinel-pill">Tête · MRU</span><span class="arrow-sep">⇄</span>';
    if (items.length === 0) {
      chain += '<span class="pill gray">Liste vide</span><span class="arrow-sep">⇄</span>';
    } else {
      items.forEach((it) => {
        const isHi = it.numero === state.highlight_num;
        chain += `<div class="node-card ${isHi ? "green" : ""}" data-flip-id="contact-${esc(it.numero)}">
          <div class="node-main">${esc(it.nom)}</div>
          <div class="node-sub">${esc(it.numero)}</div>
        </div>`;
        chain += '<span class="arrow-sep">⇄</span>';
      });
    }
    chain += '<span class="sentinel-pill">Queue · LRU</span>';
    if (state.evicted) {
      chain += `<span class="arrow-sep">→</span><div class="node-card red" data-flip-id="contact-${esc(state.evicted.numero)}">
        <div class="node-main">${esc(state.evicted.nom)}</div>
        <div class="node-sub">${esc(state.evicted.numero)} · évincé</div>
      </div>`;
    }
    chain += "</div>";

    const rows = items
      .map((it, idx) => {
        const pos =
          idx === 0
            ? '<span class="pill green">Tête (MRU)</span>'
            : idx === items.length - 1
              ? '<span class="pill amber">Queue (LRU)</span>'
              : '<span class="pill blue">Milieu</span>';
        return `<tr data-flip-id="row-${esc(it.numero)}"><td class="mono">${esc(it.numero)}</td><td class="mono">Nœud(${esc(it.nom)})</td><td>${pos}</td></tr>`;
      })
      .join("");

    const hashPanel = `<div class="subpanel">
      <div class="subpanel-title">Table de hachage index (accès direct en O(1)) — ${items.length}/${state.capacite} places</div>
      ${
        items.length
          ? `<table class="data-table"><thead><tr><th>Numéro (clé)</th><th>Pointeur</th><th>Position</th></tr></thead><tbody>${rows}</tbody></table>`
          : '<span class="pill gray">Aucune entrée</span>'
      }
    </div>`;

    return chain + hashPanel;
  }

  /* =====================================================================
     A.2 - Liste circulaire (SVG persistant + curseur orbitant)
     ===================================================================== */
  function _a2Coords(n) {
    const cx = 260;
    const cy = 160;
    const r = 110;
    return Array.from({ length: n }, (_, i) => {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / (n || 1);
      return { x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) };
    });
  }

  function renderA2(state) {
    const members = state.members || [];
    const coords = _a2Coords(members.length);
    const cx = 260;
    const cy = 160;

    let svg = `<div class="svg-wrap"><svg viewBox="0 0 520 320" width="520">${svgArrowDefs("a2")}`;

    for (let i = 0; i < members.length; i++) {
      const j = (i + 1) % members.length;
      const p1 = coords[i];
      const p2 = coords[j];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      const x1 = p1.x + ux * 36;
      const y1 = p1.y + uy * 22;
      const x2 = p2.x - ux * 38;
      const y2 = p2.y - uy * 24;
      const isWrap = i === members.length - 1;
      const col = isWrap ? T.purple : T.ink3;
      const marker = isWrap ? "url(#arr-purple-a2)" : "url(#arr-gray-a2)";
      svg += `<line class="svg-edge a2-edge-${i}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${isWrap && state.wrapped ? 2.8 : isWrap ? 2.2 : 1.5}" ${isWrap ? 'stroke-dasharray="5 4"' : ""} marker-end="${marker}" />`;
    }

    svg += `<circle cx="${cx}" cy="${cy}" r="50" fill="${T.bg}" stroke="${T.ruleStrong}" stroke-width="1.2"/>`;
    svg += `<text class="a2-center-top" x="${cx}" y="${cy - 6}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="12" font-weight="600" fill="${T.blue}">${esc(state.mois)} · T${state.tour}</text>`;
    svg += `<text class="a2-center-sub" x="${cx}" y="${cy + 13}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="11.5" font-weight="600" fill="${T.green}">${esc(state.cagnotte)}</text>`;

    members.forEach((nom, i) => {
      const c = coords[i];
      const active = i === state.active_idx;
      const fill = active ? T.amberSoft : T.paper;
      const stroke = active ? T.amber : T.blueLine;
      svg += `<rect class="svg-shape a2-box-${i}" x="${(c.x - 48).toFixed(1)}" y="${(c.y - 20).toFixed(1)}" width="96" height="40" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 2.2 : 1.4}"/>`;
      svg += `<circle class="svg-shape a2-dot-${i}" cx="${(c.x - 34).toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.5" fill="${T.amber}" opacity="${active ? 1 : 0}"/>`;
      svg += `<text class="a2-lbl-${i}" x="${(c.x + (active ? 4 : 0)).toFixed(1)}" y="${(c.y + 4.5).toFixed(1)}" text-anchor="middle" font-family="${esc(T.fontSans)}" font-size="13" font-weight="${active ? 700 : 600}" fill="${T.ink}">${esc(nom)}</text>`;
    });

    const actC = coords[state.active_idx] || { x: cx, y: cy };
    svg += `<g class="svg-glide a2-cursor" style="transform:translate(${actC.x.toFixed(1)}px, ${actC.y.toFixed(1)}px)">
      <rect class="active-pulse" x="-52" y="-24" width="104" height="48" rx="8" fill="none" stroke="${T.amber}" stroke-width="1.8" stroke-dasharray="4 3"/>
    </g>`;

    svg += "</svg></div>";
    return svg;
  }

  function updateA2(stageEl, state) {
    const members = state.members || [];
    const modeKey = `a2:${members.join(",")}`;
    if (stageEl.dataset.stageMode !== modeKey) {
      stageEl.dataset.stageMode = modeKey;
      stageEl.innerHTML = renderA2(state);
      return;
    }

    const coords = _a2Coords(members.length);
    const wrapIdx = members.length - 1;
    const wrapEdge = stageEl.querySelector(`.a2-edge-${wrapIdx}`);
    if (wrapEdge) {
      wrapEdge.setAttribute("stroke-width", state.wrapped ? "3" : "2.2");
    }
    const topTxt = stageEl.querySelector(".a2-center-top");
    if (topTxt) topTxt.textContent = `${state.mois} · T${state.tour}`;
    const subTxt = stageEl.querySelector(".a2-center-sub");
    if (subTxt) subTxt.textContent = state.cagnotte;

    members.forEach((_, i) => {
      const c = coords[i];
      const active = i === state.active_idx;
      const box = stageEl.querySelector(`.a2-box-${i}`);
      const dot = stageEl.querySelector(`.a2-dot-${i}`);
      const lbl = stageEl.querySelector(`.a2-lbl-${i}`);
      if (box) {
        box.setAttribute("fill", active ? T.amberSoft : T.paper);
        box.setAttribute("stroke", active ? T.amber : T.blueLine);
        box.setAttribute("stroke-width", active ? "2.2" : "1.4");
      }
      if (dot) dot.setAttribute("opacity", active ? "1" : "0");
      if (lbl) {
        lbl.setAttribute("x", (c.x + (active ? 4 : 0)).toFixed(1));
        lbl.setAttribute("font-weight", active ? "700" : "600");
      }
    });

    const cursor = stageEl.querySelector(".a2-cursor");
    const actC = coords[state.active_idx];
    if (cursor && actC) {
      cursor.style.transform = `translate(${actC.x.toFixed(1)}px, ${actC.y.toFixed(1)}px)`;
    }
  }

  /* =====================================================================
     A.3 - Skip List (SVG persistant + curseur glissant sur les voies)
     ===================================================================== */
  function _a3Layout(state) {
    const keys = state.keys || [];
    const levels = state.levels || {};
    const yMap = { 2: 60, 1: 138, 0: 216 };
    const xCols = { "-inf": 128 };
    keys.forEach((k, idx) => {
      xCols[String(k)] = 230 + idx * 84;
    });
    const xNil = 230 + keys.length * 84;
    const totalW = xNil + 56;
    return { keys, levels, yMap, xCols, xNil, totalW };
  }

  function renderA3(state) {
    if (state.mode === "scale") {
      const maxLog = 22;
      const rowsHtml = state.rows
        .map((r) => {
          const pct = Math.min(100, Math.round((r.levels / maxLog) * 100));
          return `<tr>
            <td><strong>${esc(r.label)}</strong></td>
            <td class="mono">${r.n.toLocaleString("fr-FR")}</td>
            <td class="mono"><strong>${r.levels}</strong></td>
            <td class="mono">${r.log2}</td>
            <td><div class="scale-bar"><div class="scale-bar-fill" data-target-pct="${pct}" style="width:${pct}%"></div></div></td>
          </tr>`;
        })
        .join("");
      return `<div class="subpanel">
        <div class="subpanel-title">Croissance logarithmique du nombre de niveaux (p = 1/2)</div>
        <table class="data-table"><thead><tr><th>Jeu de données</th><th>n éléments</th><th>Niveaux observés</th><th>log₂(n)</th><th>Échelle</th></tr></thead><tbody>${rowsHtml}</tbody></table>
      </div>`;
    }

    const { keys, levels, yMap, xCols, xNil, totalW } = _a3Layout(state);
    const path = state.path || [];
    const pathSet = new Set(path.map((p) => `${p.level}:${p.val}`));
    const dropSet = new Set();
    for (let i = 1; i < path.length; i++) {
      const prev = path[i - 1];
      const cur = path[i];
      if (prev.val === cur.val && prev.level > cur.level) {
        dropSet.add(`${prev.level}->${cur.level}:${cur.val}`);
      }
    }

    let svg = `<div class="svg-wrap"><svg viewBox="0 0 ${totalW} 276" width="${totalW}">${svgArrowDefs("a3")}`;

    keys.forEach((k) => {
      const x = xCols[String(k)];
      svg += `<line x1="${x}" y1="44" x2="${x}" y2="234" stroke="${T.rule}" stroke-dasharray="3 4" stroke-width="1"/>`;
    });

    // Flèches verticales possibles pré-montées
    [2, 1].forEach((niv) => {
      const upper = new Set(["-inf", ...(levels[String(niv)] || []).map(String)]);
      const lower = new Set(["-inf", ...(levels[String(niv - 1)] || []).map(String)]);
      upper.forEach((val) => {
        if (!lower.has(val)) return;
        const x = xCols[val];
        const active = dropSet.has(`${niv}->${niv - 1}:${val}`);
        svg += `<line class="svg-edge a3-drop" data-drop="${niv}->${niv - 1}:${esc(val)}" x1="${x}" y1="${yMap[niv] + 17}" x2="${x}" y2="${yMap[niv - 1] - 17}" stroke="${T.green}" stroke-width="2.2" opacity="${active ? 1 : 0}" marker-end="url(#arr-green-a3)"/>`;
      });
    });

    [2, 1, 0].forEach((niv) => {
      const y = yMap[niv];
      const lbl = niv === 2 ? "NIV 2 · Express" : niv === 1 ? "NIV 1 · Direct" : "NIV 0 · Omnibus";
      svg += `<text x="10" y="${y + 4}" font-family="${esc(T.fontMono)}" font-size="11" font-weight="600" fill="${T.ink3}">${lbl}</text>`;
      const present = levels[String(niv)] || [];
      const chain = ["-inf", ...present];

      for (let i = 0; i < chain.length; i++) {
        const cur = chain[i];
        const nextVal = i + 1 < chain.length ? chain[i + 1] : "NIL";
        const x1 = xCols[String(cur)] + 24;
        const x2 = i + 1 < chain.length ? xCols[String(nextVal)] - 26 : xNil - 26;
        const inPath =
          pathSet.has(`${niv}:${cur}`) &&
          i + 1 < chain.length &&
          pathSet.has(`${niv}:${nextVal}`);
        svg += `<line class="svg-edge a3-edge" data-edge="${niv}:${esc(cur)}->${esc(nextVal)}" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${inPath ? T.green : T.ruleStrong}" stroke-width="${inPath ? 2.4 : 1.3}" marker-end="${inPath ? "url(#arr-green-a3)" : "url(#arr-gray-a3)"}"/>`;
      }

      chain.forEach((val) => {
        const cx = xCols[String(val)];
        const isCur = state.cur_level === niv && String(state.cur_val) === String(val);
        const inPath = pathSet.has(`${niv}:${val}`);
        let fill = T.blueSoft;
        let stroke = T.blueLine;
        if (val === "-inf") {
          fill = T.subtle;
          stroke = T.ruleStrong;
        }
        if (inPath) {
          fill = T.greenSoft;
          stroke = T.green;
        }
        if (isCur) {
          if (state.move === "missing") {
            fill = T.redSoft;
            stroke = T.red;
          } else {
            fill = T.amberSoft;
            stroke = T.amber;
          }
        }
        const label = val === "-inf" ? "TÊTE" : String(val);
        svg += `<rect class="svg-shape a3-node" data-node="${niv}:${esc(val)}" x="${cx - 24}" y="${y - 15}" width="48" height="30" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${isCur ? 2.2 : 1.4}"/>`;
        svg += `<text x="${cx}" y="${y + 4.5}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="12.5" font-weight="600" fill="${T.ink}">${esc(label)}</text>`;
      });

      svg += `<rect x="${xNil - 22}" y="${y - 13}" width="44" height="26" rx="4" fill="${T.bg}" stroke="${T.ruleStrong}" stroke-dasharray="3 3"/>`;
      svg += `<text x="${xNil}" y="${y + 4}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="11" font-weight="600" fill="${T.ink3}">NIL</text>`;
    });

    const curX = xCols[String(state.cur_val)] ?? xCols["-inf"];
    const curY = yMap[state.cur_level] ?? yMap[2];
    const curStroke = state.move === "missing" ? T.red : T.amber;
    svg += `<g class="svg-glide a3-cursor" style="transform:translate(${curX}px, ${curY}px)">
      <rect class="svg-shape a3-cursor-rect" x="-28" y="-19" width="56" height="38" rx="6" fill="none" stroke="${curStroke}" stroke-width="2.2"/>
    </g>`;

    const hasTarget = state.target !== null && state.target !== undefined;
    const badgeCol = state.result === true ? T.green : state.result === false ? T.red : T.blue;
    const badgeTxt = !hasTarget
      ? ""
      : state.result === true
        ? `CIBLE ${state.target} · TROUVÉE`
        : state.result === false
          ? `CIBLE ${state.target} · ABSENTE`
          : `RECHERCHE DE ${state.target}`;
    svg += `<text class="a3-status" x="${(totalW / 2).toFixed(1)}" y="22" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="12.5" font-weight="700" letter-spacing="0.04em" fill="${badgeCol}">${esc(badgeTxt)}</text>`;

    svg += "</svg></div>";
    return svg;
  }

  function updateA3(stageEl, state) {
    if (state.mode === "scale") {
      stageEl.dataset.stageMode = "a3-scale";
      stageEl.innerHTML = renderA3(state);
      if (!prefersReducedMotion() && typeof requestAnimationFrame === "function") {
        const fills = stageEl.querySelectorAll(".scale-bar-fill");
        fills.forEach((f) => {
          f.style.width = "0%";
        });
        requestAnimationFrame(() => {
          void stageEl.offsetWidth;
          fills.forEach((f) => {
            f.style.width = `${f.dataset.targetPct || 0}%`;
          });
        });
      }
      return;
    }

    if (stageEl.dataset.stageMode !== "a3-search") {
      stageEl.dataset.stageMode = "a3-search";
      stageEl.innerHTML = renderA3(state);
      return;
    }

    const { yMap, xCols } = _a3Layout(state);
    const path = state.path || [];
    const pathSet = new Set(path.map((p) => `${p.level}:${p.val}`));
    const dropSet = new Set();
    for (let i = 1; i < path.length; i++) {
      const prev = path[i - 1];
      const cur = path[i];
      if (prev.val === cur.val && prev.level > cur.level) {
        dropSet.add(`${prev.level}->${cur.level}:${cur.val}`);
      }
    }

    stageEl.querySelectorAll(".a3-drop").forEach((el) => {
      el.setAttribute("opacity", dropSet.has(el.dataset.drop) ? "1" : "0");
    });

    stageEl.querySelectorAll(".a3-edge").forEach((el) => {
      const [niv, pair] = el.dataset.edge.split(":");
      const [cur, nextVal] = pair.split("->");
      const inPath =
        nextVal !== "NIL" && pathSet.has(`${niv}:${cur}`) && pathSet.has(`${niv}:${nextVal}`);
      el.setAttribute("stroke", inPath ? T.green : T.ruleStrong);
      el.setAttribute("stroke-width", inPath ? "2.4" : "1.3");
      el.setAttribute("marker-end", inPath ? "url(#arr-green-a3)" : "url(#arr-gray-a3)");
    });

    stageEl.querySelectorAll(".a3-node").forEach((el) => {
      const [nivStr, val] = el.dataset.node.split(":");
      const niv = Number(nivStr);
      const isCur = state.cur_level === niv && String(state.cur_val) === String(val);
      const inPath = pathSet.has(`${niv}:${val}`);
      let fill = T.blueSoft;
      let stroke = T.blueLine;
      if (val === "-inf") {
        fill = T.subtle;
        stroke = T.ruleStrong;
      }
      if (inPath) {
        fill = T.greenSoft;
        stroke = T.green;
      }
      if (isCur) {
        if (state.move === "missing") {
          fill = T.redSoft;
          stroke = T.red;
        } else {
          fill = T.amberSoft;
          stroke = T.amber;
        }
      }
      el.setAttribute("fill", fill);
      el.setAttribute("stroke", stroke);
      el.setAttribute("stroke-width", isCur ? "2.2" : "1.4");
    });

    const cursor = stageEl.querySelector(".a3-cursor");
    const cursorRect = stageEl.querySelector(".a3-cursor-rect");
    const curX = xCols[String(state.cur_val)] ?? xCols["-inf"];
    const curY = yMap[state.cur_level] ?? yMap[2];
    if (cursor) {
      cursor.style.transform = `translate(${curX}px, ${curY}px)`;
    }
    if (cursorRect) {
      cursorRect.setAttribute("stroke", state.move === "missing" ? T.red : T.amber);
    }

    const status = stageEl.querySelector(".a3-status");
    if (status) {
      const hasTarget = state.target !== null && state.target !== undefined;
      const badgeCol = state.result === true ? T.green : state.result === false ? T.red : T.blue;
      const badgeTxt = !hasTarget
        ? ""
        : state.result === true
          ? `CIBLE ${state.target} · TROUVÉE`
          : state.result === false
            ? `CIBLE ${state.target} · ABSENTE`
            : `RECHERCHE DE ${state.target}`;
      status.setAttribute("fill", badgeCol);
      status.textContent = badgeTxt;
    }
  }

  /* =====================================================================
     A.4 - Liste déroulée (FLIP par valeur + par bloc lors du split)
     ===================================================================== */
  function renderA4(state) {
    const blocks = state.blocks || [];
    const B = state.B || 4;
    const hiSet = new Set(state.highlight_blocks || []);

    let html = '<div class="chain-row">';
    blocks.forEach((vals, idx) => {
      const isHi = hiSet.has(idx);
      const slots = [];
      for (let s = 0; s < B; s++) {
        if (s < vals.length) {
          const isNew = vals[s] === state.inserted && isHi;
          slots.push(
            `<span class="pill ${isNew ? "green" : "blue"} slot-chip" data-flip-id="val-${esc(vals[s])}">${esc(vals[s])}</span>`
          );
        } else {
          slots.push('<span class="pill gray slot-chip">_</span>');
        }
      }
      html += `<div class="block-card ${isHi ? "is-hi" : ""}" data-flip-id="block-${idx}">
        <div class="block-head">
          <span>Minibus #${idx + 1}</span>
          <span>nb = ${vals.length}/${B}</span>
        </div>
        <div class="block-slots">${slots.join("")}</div>
      </div>`;
      html += '<span class="arrow-sep">→</span>';
    });
    html += '<span class="sentinel-pill" data-flip-id="a4-nil">NIL</span></div>';

    if (state.did_split) {
      html +=
        '<div class="alert-box purple" data-flip-id="a4-split-alert">Découpage (split) déclenché : le bloc plein de capacité 4 a été divisé en deux blocs consécutifs.</div>';
    }
    return html;
  }

  /* =====================================================================
     A.5 - Buffer circulaire (SVG persistant + 2 pointeurs orbitants)
     ===================================================================== */
  function _a5Coords(N) {
    const cx = 180;
    const cy = 150;
    const r = 96;
    return Array.from({ length: N }, (_, i) => {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / N;
      return {
        ang,
        x: cx + r * Math.cos(ang),
        y: cy + r * Math.sin(ang),
        lx: cx + (r + 45) * Math.cos(ang),
        ly: cy + (r + 45) * Math.sin(ang),
      };
    });
  }

  function renderA5(state) {
    const tab = state.tab || [];
    const N = state.N || 5;
    const cx = 180;
    const cy = 150;
    const r = 96;
    const coords = _a5Coords(N);

    let svg = `<div class="two-col"><div><div class="svg-wrap"><svg viewBox="0 0 360 300" width="360">${svgArrowDefs("a5")}`;
    svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${T.ruleStrong}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    svg += `<text x="${cx}" y="${cy - 7}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="11" font-weight="600" fill="${T.ink3}">OCCUPATION</text>`;
    svg += `<text class="a5-occ" x="${cx}" y="${cy + 14}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="17" font-weight="700" fill="${state.taille === N ? T.red : T.green}">${state.taille} / ${N}</text>`;

    for (let i = 0; i < N; i++) {
      const p = coords[i];
      const val = tab[i];
      const isT = i === state.tete;
      const isQ = i === state.queue;
      const isAct = i === state.active_idx;
      const fill = isAct ? T.amberSoft : val ? T.blueSoft : T.paper;
      const stroke = isT ? T.green : isQ ? T.purple : val ? T.blueLine : T.ruleStrong;

      svg += `<circle class="svg-shape a5-ring-c-${i}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="28" fill="${fill}" stroke="${stroke}" stroke-width="${isT || isQ ? 2.4 : 1.4}"/>`;
      svg += `<text x="${p.x.toFixed(1)}" y="${(p.y - 8).toFixed(1)}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="10" fill="${T.ink3}">idx ${i}</text>`;
      svg += `<text class="a5-ring-v-${i}" x="${p.x.toFixed(1)}" y="${(p.y + 11).toFixed(1)}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="15.5" font-weight="700" fill="${T.ink}">${esc(val ?? "_")}</text>`;
    }

    const samePtr = state.tete === state.queue;
    const tp = coords[state.tete] || coords[0];
    const qp = coords[state.queue] || coords[0];
    const tOffY = samePtr ? -7 : 0;
    const qOffY = samePtr ? 8 : 0;

    svg += `<g class="svg-glide a5-ptr-tete" style="transform:translate(${tp.lx.toFixed(1)}px, ${(tp.ly + tOffY).toFixed(1)}px)">
      <rect x="-24" y="-9" width="48" height="17" rx="3" fill="${T.greenSoft}" stroke="${T.greenLine}"/>
      <text x="0" y="3" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="10" font-weight="700" fill="${T.green}">TÊTE</text>
    </g>`;
    svg += `<g class="svg-glide a5-ptr-queue" style="transform:translate(${qp.lx.toFixed(1)}px, ${(qp.ly + qOffY).toFixed(1)}px)">
      <rect x="-26" y="-9" width="52" height="17" rx="3" fill="${T.purpleSoft}" stroke="${T.purpleLine}"/>
      <text x="0" y="3" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="10" font-weight="700" fill="${T.purple}">QUEUE</text>
    </g>`;

    svg += "</svg></div></div>";

    const cells = tab
      .map((v, i) => {
        const badges = [];
        if (i === state.tete) badges.push('<span class="pill green">TÊTE</span>');
        if (i === state.queue) badges.push('<span class="pill purple">QUEUE</span>');
        return `<td class="mem-cell ${i === state.active_idx ? "is-active" : ""}" data-a5-cell="${i}">
          <div class="mem-idx">idx ${i}</div>
          <div class="mem-val" data-a5-val="${i}">${esc(v ?? "_")}</div>
          <div class="mem-tag" data-a5-tag="${i}">${badges.join(" ") || "&nbsp;"}</div>
        </td>`;
      })
      .join("");

    let right = `<div class="subpanel">
      <div class="subpanel-title">Représentation en mémoire (tableau contigu de taille N = ${N})</div>
      <table class="data-table mem-grid"><tbody><tr>${cells}</tr></tbody></table>
      <div class="kv-strip">
        <span>tete = <strong class="a5-kv-tete">${state.tete}</strong></span>
        <span>queue = <strong class="a5-kv-queue">${state.queue}</strong></span>
        <span>taille = <strong class="a5-kv-taille">${state.taille}</strong></span>
      </div>
      <div class="a5-alert-slot">${
        state.error
          ? `<div class="alert-box red" style="margin-top:12px">OverflowError : ${esc(state.error)}</div>`
          : ""
      }</div>
    </div></div>`;
    return svg + right;
  }

  function updateA5(stageEl, state) {
    const N = state.N || 5;
    const modeKey = `a5:${N}`;
    if (stageEl.dataset.stageMode !== modeKey) {
      stageEl.dataset.stageMode = modeKey;
      stageEl.innerHTML = renderA5(state);
      return;
    }

    const tab = state.tab || [];
    const coords = _a5Coords(N);

    const occ = stageEl.querySelector(".a5-occ");
    if (occ) {
      occ.textContent = `${state.taille} / ${N}`;
      occ.setAttribute("fill", state.taille === N ? T.red : T.green);
    }

    for (let i = 0; i < N; i++) {
      const val = tab[i];
      const nextText = String(val ?? "_");
      const isT = i === state.tete;
      const isQ = i === state.queue;
      const isAct = i === state.active_idx;
      const fill = isAct ? T.amberSoft : val ? T.blueSoft : T.paper;
      const stroke = isT ? T.green : isQ ? T.purple : val ? T.blueLine : T.ruleStrong;

      const circle = stageEl.querySelector(`.a5-ring-c-${i}`);
      const rText = stageEl.querySelector(`.a5-ring-v-${i}`);
      if (circle) {
        circle.setAttribute("fill", fill);
        circle.setAttribute("stroke", stroke);
        circle.setAttribute("stroke-width", isT || isQ ? "2.4" : "1.4");
      }
      if (rText && rText.textContent !== nextText) {
        rText.textContent = nextText;
      }

      const cell = stageEl.querySelector(`[data-a5-cell="${i}"]`);
      const valEl = stageEl.querySelector(`[data-a5-val="${i}"]`);
      const tagEl = stageEl.querySelector(`[data-a5-tag="${i}"]`);
      if (cell) cell.classList.toggle("is-active", isAct);
      if (valEl && valEl.textContent !== nextText) {
        valEl.textContent = nextText;
        triggerValPop(valEl);
      }
      if (tagEl) {
        const badges = [];
        if (isT) badges.push('<span class="pill green">TÊTE</span>');
        if (isQ) badges.push('<span class="pill purple">QUEUE</span>');
        tagEl.innerHTML = badges.join(" ") || "&nbsp;";
      }
    }

    const samePtr = state.tete === state.queue;
    const tp = coords[state.tete] || coords[0];
    const qp = coords[state.queue] || coords[0];
    const ptrT = stageEl.querySelector(".a5-ptr-tete");
    const ptrQ = stageEl.querySelector(".a5-ptr-queue");
    if (ptrT) {
      ptrT.style.transform = `translate(${tp.lx.toFixed(1)}px, ${(tp.ly + (samePtr ? -7 : 0)).toFixed(1)}px)`;
    }
    if (ptrQ) {
      ptrQ.style.transform = `translate(${qp.lx.toFixed(1)}px, ${(qp.ly + (samePtr ? 8 : 0)).toFixed(1)}px)`;
    }

    const kvT = stageEl.querySelector(".a5-kv-tete");
    const kvQ = stageEl.querySelector(".a5-kv-queue");
    const kvS = stageEl.querySelector(".a5-kv-taille");
    if (kvT) kvT.textContent = String(state.tete);
    if (kvQ) kvQ.textContent = String(state.queue);
    if (kvS) kvS.textContent = String(state.taille);

    const alertSlot = stageEl.querySelector(".a5-alert-slot");
    if (alertSlot) {
      alertSlot.innerHTML = state.error
        ? `<div class="alert-box red" style="margin-top:12px">OverflowError : ${esc(state.error)}</div>`
        : "";
    }
  }

  /* =====================================================================
     A.6 - Deque monotone (fenêtre glissante + FLIP sur deque)
     ===================================================================== */
  function _a6WindowGeom(state) {
    const barW = 54;
    const gap = 16;
    const wx = 24 + state.win_start * (barW + gap) - 6;
    const ww = (state.day_idx - state.win_start + 1) * (barW + gap) - gap + 12;
    return { wx, ww };
  }

  function renderA6(state) {
    const prix = state.prix || [];
    const maxP = Math.max(...prix, 1);
    const barW = 54;
    const gap = 16;
    const baseY = 186;
    const maxH = 132;
    const totalW = 48 + prix.length * (barW + gap);
    const { wx, ww } = _a6WindowGeom(state);

    let svg = `<div class="svg-wrap"><svg viewBox="0 0 ${totalW} 226" width="${totalW}">`;

    [0.5, 1].forEach((ratio) => {
      const gy = baseY - Math.round(maxH * ratio);
      svg += `<line x1="20" y1="${gy}" x2="${totalW - 20}" y2="${gy}" stroke="${T.rule}" stroke-dasharray="3 4" stroke-width="1"/>`;
    });
    svg += `<line x1="18" y1="${baseY}" x2="${totalW - 18}" y2="${baseY}" stroke="${T.ruleStrong}" stroke-width="1.2"/>`;

    svg += `<g class="svg-glide a6-window" style="transform:translateX(${wx}px)">
      <rect class="svg-shape a6-win-rect" x="0" y="24" width="${ww}" height="190" rx="6" fill="rgba(30, 78, 121, 0.06)" stroke="${T.blue}" stroke-width="1.6" stroke-dasharray="5 3"/>
      <text class="a6-win-lbl" x="${(ww / 2).toFixed(1)}" y="15" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="11" font-weight="600" fill="${T.blue}">FENÊTRE k = ${state.k}</text>
    </g>`;

    prix.forEach((p, idx) => {
      const h = Math.round((p / maxP) * maxH);
      const x = 24 + idx * (barW + gap);
      const y = baseY - h;
      const inWin = idx >= state.win_start && idx <= state.day_idx;
      const isMax = idx === state.cur_max_idx;
      const isCur = idx === state.day_idx;
      let fill = inWin ? T.blueSoft : T.subtle;
      let stroke = inWin ? T.blueLine : T.ruleStrong;
      if (isCur) {
        fill = T.amberSoft;
        stroke = T.amber;
      }
      if (isMax) {
        fill = T.greenSoft;
        stroke = T.green;
      }

      svg += `<rect class="svg-shape a6-bar-${idx}" x="${x}" y="${y}" width="${barW}" height="${h}" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="${isMax || isCur ? 2 : 1.2}"/>`;
      svg += `<text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="12" font-weight="700" fill="${T.ink}">${p}</text>`;
      svg += `<text x="${x + barW / 2}" y="204" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="11.5" font-weight="600" fill="${T.ink2}">J${idx + 1}</text>`;
    });
    svg += "</svg></div>";

    const dqPills = (state.deque || [])
      .map(
        (idx, pos) =>
          `<span class="pill ${pos === 0 ? "green" : "blue"}" data-flip-id="dq-${idx}">J${idx + 1} · ${prix[idx]} FCFA</span>`
      )
      .join(' <span class="arrow-sep">→</span> ');

    const info = `<div class="two-col">
      <div class="subpanel">
        <div class="subpanel-title">Deque monotone (prix décroissants)</div>
        <div class="chain-row a6-dq-row" style="justify-content:flex-start"><span class="sentinel-pill" data-flip-id="dq-front">Avant</span> ${dqPills} <span class="sentinel-pill" data-flip-id="dq-back">Arrière</span></div>
      </div>
      <div class="subpanel">
        <div class="subpanel-title">Maximums glissants calculés</div>
        <div class="mono a6-results" style="font-size:14.5px;font-weight:700;color:${T.ink}">${
          state.results.length
            ? state.results.join("  ·  ") + " FCFA"
            : "(en attente du 3e jour)"
        }</div>
      </div>
    </div>`;
    return svg + info;
  }

  function updateA6(stageEl, state) {
    const prix = state.prix || [];
    const modeKey = `a6:${prix.join(",")}`;
    if (stageEl.dataset.stageMode !== modeKey) {
      stageEl.dataset.stageMode = modeKey;
      stageEl.innerHTML = renderA6(state);
      return;
    }

    const { wx, ww } = _a6WindowGeom(state);
    const winGrp = stageEl.querySelector(".a6-window");
    const winRect = stageEl.querySelector(".a6-win-rect");
    const winLbl = stageEl.querySelector(".a6-win-lbl");
    if (winGrp) winGrp.style.transform = `translateX(${wx}px)`;
    if (winRect) winRect.setAttribute("width", String(ww));
    if (winLbl) winLbl.setAttribute("x", (ww / 2).toFixed(1));

    prix.forEach((_, idx) => {
      const bar = stageEl.querySelector(`.a6-bar-${idx}`);
      if (!bar) return;
      const inWin = idx >= state.win_start && idx <= state.day_idx;
      const isMax = idx === state.cur_max_idx;
      const isCur = idx === state.day_idx;
      let fill = inWin ? T.blueSoft : T.subtle;
      let stroke = inWin ? T.blueLine : T.ruleStrong;
      if (isCur) {
        fill = T.amberSoft;
        stroke = T.amber;
      }
      if (isMax) {
        fill = T.greenSoft;
        stroke = T.green;
      }
      bar.setAttribute("fill", fill);
      bar.setAttribute("stroke", stroke);
      bar.setAttribute("stroke-width", isMax || isCur ? "2" : "1.2");
    });

    const dqRow = stageEl.querySelector(".a6-dq-row");
    if (dqRow) {
      const dqPills = (state.deque || [])
        .map(
          (idx, pos) =>
            `<span class="pill ${pos === 0 ? "green" : "blue"}" data-flip-id="dq-${idx}">J${idx + 1} · ${prix[idx]} FCFA</span>`
        )
        .join(' <span class="arrow-sep">→</span> ');
      animateFlipInContainer(dqRow, () => {
        dqRow.innerHTML = `<span class="sentinel-pill" data-flip-id="dq-front">Avant</span> ${dqPills} <span class="sentinel-pill" data-flip-id="dq-back">Arrière</span>`;
      });
    }

    const resEl = stageEl.querySelector(".a6-results");
    if (resEl) {
      resEl.textContent = state.results.length
        ? state.results.join("  ·  ") + " FCFA"
        : "(en attente du 3e jour)";
    }
  }

  /* =====================================================================
     A.7 - Pile min et File à deux piles (FLIP sur éléments & transfert)
     ===================================================================== */
  function _stackHtml(title, items, accentClass, topHighlight, prefix, byValue) {
    const rev = [...items].reverse();
    const rows = rev.length
      ? rev
          .map((v, revIdx) => {
            const origIdx = items.length - 1 - revIdx;
            const isTop = revIdx === 0;
            const cls = isTop && topHighlight ? "stack-item is-top" : "stack-item";
            const flipId = byValue ? `${prefix}-${v}` : `${prefix}-${origIdx}-${v}`;
            return `<div class="${cls}" data-flip-id="${esc(flipId)}"><span>${esc(v)}</span>${isTop ? '<span class="stack-top-tag">sommet</span>' : ""}</div>`;
          })
          .join("")
      : '<span class="pill gray" style="text-align:center">Pile vide</span>';
    return `<div class="subpanel stack-panel">
      <div class="subpanel-title"><span class="pill ${accentClass}">${esc(title)}</span></div>
      <div class="stack-list">${rows}</div>
    </div>`;
  }

  function renderA7(state) {
    if (state.kind === "pile_min") {
      return `<div class="two-col">
        ${_stackHtml("Pile principale", state.pile, "blue", false, "pile", false)}
        ${_stackHtml("Pile secondaire · Mins O(1)", state.mins, "green", true, "mins", false)}
      </div>
      <div class="alert-box green" data-flip-id="a7-min-box">Minimum actuel lu en O(1) : <strong>${esc(state.current_min)}</strong> (sommet de la pile Mins).</div>`;
    }

    let html = `<div class="two-col">
      ${_stackHtml("Pile Entrée · ajouts LIFO", state.entree, "amber", false, "sac", true)}
      ${_stackHtml("Pile Sortie · retraits FIFO", state.sortie, "green", true, "sac", true)}
    </div>`;
    if (state.transferred) {
      html +=
        '<div class="alert-box purple" data-flip-id="a7-transfer">Transfert Entrée → Sortie effectué : l’ordre des sacs est inversé, le plus ancien est désormais au sommet.</div>';
    }
    if (state.delivered) {
      html += `<div class="alert-box green" data-flip-id="a7-delivered">Sac livré (FIFO) : <strong>${esc(state.delivered)}</strong></div>`;
    }
    return html;
  }

  /* =====================================================================
     A.8 - Tas binaire (nœuds glissant physiquement lors des échanges)
     ===================================================================== */
  const A8_COORDS = [
    { x: 280, y: 40 },
    { x: 150, y: 112 },
    { x: 410, y: 112 },
    { x: 85, y: 184 },
    { x: 215, y: 184 },
    { x: 345, y: 184 },
    { x: 475, y: 184 },
  ];

  function _a8NodeStyle(i, state) {
    const isA = i === state.hi_a;
    const isB = i === state.hi_b;
    const isRoot = i === 0;
    let fill = T.paper;
    let stroke = T.blueLine;
    if (isRoot) {
      fill = T.greenSoft;
      stroke = T.green;
    }
    if (isB) {
      fill = T.blueSoft;
      stroke = T.blue;
    }
    if (isA) {
      fill = T.amberSoft;
      stroke = T.amber;
    }
    return { fill, stroke, sw: isA || isB ? "2.4" : "1.6" };
  }

  function _a8DatasetKey(heap) {
    const s = new Set(heap);
    if (s.has(50) || s.has(30) || s.has(40) || s.has(45)) return "a8-set1";
    return "a8-set2";
  }

  function _a8FullUniverse(datasetKey) {
    return datasetKey === "a8-set1"
      ? [50, 30, 40, 15, 10, 20, 45]
      : [12, 70, 35, 90, 5, 60, 25];
  }

  function renderA8(state) {
    const heap = state.heap || [];
    const act = state.active_n ?? heap.length;

    let svg = '<div class="svg-wrap"><svg viewBox="0 0 560 232" width="560">';
    for (let i = 1; i < A8_COORDS.length; i++) {
      const pIdx = Math.floor((i - 1) / 2);
      const vis = i < act;
      svg += `<line class="svg-edge a8-edge-${i}" x1="${A8_COORDS[pIdx].x}" y1="${A8_COORDS[pIdx].y}" x2="${A8_COORDS[i].x}" y2="${A8_COORDS[i].y}" stroke="${T.ruleStrong}" stroke-width="1.6" opacity="${vis ? 1 : 0}"/>`;
    }

    const hasSwap = Array.isArray(state.swap_pair) && state.swap_pair[0] < A8_COORDS.length && state.swap_pair[1] < A8_COORDS.length;
    const sa = hasSwap ? A8_COORDS[state.swap_pair[0]] : A8_COORDS[0];
    const sb = hasSwap ? A8_COORDS[state.swap_pair[1]] : A8_COORDS[0];
    svg += `<line class="svg-edge a8-swap-edge" x1="${sa.x}" y1="${sa.y}" x2="${sb.x}" y2="${sb.y}" stroke="${T.amber}" stroke-width="2.6" stroke-dasharray="5 3" opacity="${hasSwap ? 1 : 0}"/>`;

    // Repères idx fixes sous les emplacements actifs
    for (let i = 0; i < A8_COORDS.length; i++) {
      const c = A8_COORDS[i];
      svg += `<text class="svg-shape a8-idx-${i}" x="${c.x}" y="${c.y + 34}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="10.5" fill="${T.ink3}" opacity="${i < act ? 1 : 0}">idx ${i}</text>`;
    }

    // Nœuds mobiles indexés par valeur (dans le jeu complet pour permettre apparition/disparition fluide)
    const universe = _a8FullUniverse(_a8DatasetKey(heap));
    const idxByVal = new Map();
    heap.forEach((v, idx) => idxByVal.set(v, idx));

    universe.forEach((v) => {
      const idx = idxByVal.get(v);
      const inActiveTree = idx !== undefined && idx < act && idx < A8_COORDS.length;
      const coordIdx = idx !== undefined && idx < A8_COORDS.length ? idx : 0;
      const c = A8_COORDS[coordIdx];
      const st = inActiveTree ? _a8NodeStyle(idx, state) : { fill: T.paper, stroke: T.ruleStrong, sw: "1.4" };
      const scaleStr = inActiveTree ? "" : " scale(0.72)";
      svg += `<g class="svg-glide a8-node" data-val="${v}" style="transform:translate(${c.x}px, ${c.y}px)${scaleStr};opacity:${inActiveTree ? 1 : 0}">
        <circle class="svg-shape a8-circle" cx="0" cy="0" r="22" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${st.sw}"/>
        <text x="0" y="5" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="14" font-weight="700" fill="${T.ink}">${v}</text>
      </g>`;
    });

    svg += `<text class="svg-shape a8-empty-msg" x="280" y="116" text-anchor="middle" font-family="${esc(T.fontSans)}" font-size="14.5" font-weight="600" fill="${T.green}" opacity="${act === 0 ? 1 : 0}">Tas vidé : le tableau ci-dessous est entièrement trié.</text>`;
    svg += "</svg></div>";

    const cells = heap
      .map((v, i) => {
        const isSorted = state.sorted_from !== null && i >= state.sorted_from;
        const isA = i === state.hi_a;
        const isB = i === state.hi_b;
        const cls = isSorted
          ? "is-sorted"
          : isA
            ? "is-active"
            : isB
              ? "is-compared"
              : "";
        const tag = isSorted
          ? '<span class="pill green">trié</span>'
          : isA
            ? '<span class="pill amber">actif</span>'
            : isB
              ? '<span class="pill blue">comparé</span>'
              : "&nbsp;";
        return `<td class="mem-cell ${cls}" data-a8-cell="${i}">
          <div class="mem-idx">idx ${i}</div>
          <div class="mem-val" data-a8-val="${i}">${v}</div>
          <div class="mem-tag" data-a8-tag="${i}">${tag}</div>
        </td>`;
      })
      .join("");

    return (
      svg +
      `<div class="subpanel">
        <div class="subpanel-title a8-phase-title">${esc(state.phase)} — Tableau implicite (${act} élément(s) dans le tas)</div>
        <table class="data-table mem-grid a8-table"><tbody><tr class="a8-row">${cells}</tr></tbody></table>
      </div>`
    );
  }

  function updateA8(stageEl, state) {
    const heap = state.heap || [];
    const dsKey = _a8DatasetKey(heap);
    if (stageEl.dataset.stageMode !== dsKey) {
      stageEl.dataset.stageMode = dsKey;
      stageEl.innerHTML = renderA8(state);
      return;
    }

    const act = state.active_n ?? heap.length;

    for (let i = 1; i < A8_COORDS.length; i++) {
      const edge = stageEl.querySelector(`.a8-edge-${i}`);
      if (edge) edge.setAttribute("opacity", i < act ? "1" : "0");
    }
    for (let i = 0; i < A8_COORDS.length; i++) {
      const idxLbl = stageEl.querySelector(`.a8-idx-${i}`);
      if (idxLbl) idxLbl.setAttribute("opacity", i < act ? "1" : "0");
    }

    const swapEdge = stageEl.querySelector(".a8-swap-edge");
    if (swapEdge) {
      const hasSwap = Array.isArray(state.swap_pair) && state.swap_pair[0] < A8_COORDS.length && state.swap_pair[1] < A8_COORDS.length;
      if (hasSwap) {
        const sa = A8_COORDS[state.swap_pair[0]];
        const sb = A8_COORDS[state.swap_pair[1]];
        swapEdge.setAttribute("x1", String(sa.x));
        swapEdge.setAttribute("y1", String(sa.y));
        swapEdge.setAttribute("x2", String(sb.x));
        swapEdge.setAttribute("y2", String(sb.y));
      }
      swapEdge.setAttribute("opacity", hasSwap ? "1" : "0");
    }

    const idxByVal = new Map();
    heap.forEach((v, idx) => idxByVal.set(v, idx));

    stageEl.querySelectorAll(".a8-node").forEach((node) => {
      const v = Number(node.dataset.val);
      const idx = idxByVal.get(v);
      const inActiveTree = idx !== undefined && idx < act && idx < A8_COORDS.length;
      if (inActiveTree) {
        const c = A8_COORDS[idx];
        const st = _a8NodeStyle(idx, state);
        node.style.transform = `translate(${c.x}px, ${c.y}px)`;
        node.style.opacity = "1";
        const circle = node.querySelector(".a8-circle");
        if (circle) {
          circle.setAttribute("fill", st.fill);
          circle.setAttribute("stroke", st.stroke);
          circle.setAttribute("stroke-width", st.sw);
        }
      } else {
        const fallIdx = idx !== undefined && idx < A8_COORDS.length ? idx : 0;
        const c = A8_COORDS[fallIdx];
        node.style.transform = `translate(${c.x}px, ${c.y}px) scale(0.72)`;
        node.style.opacity = "0";
      }
    });

    const emptyMsg = stageEl.querySelector(".a8-empty-msg");
    if (emptyMsg) emptyMsg.setAttribute("opacity", act === 0 ? "1" : "0");

    const titleEl = stageEl.querySelector(".a8-phase-title");
    if (titleEl) {
      titleEl.textContent = `${state.phase} — Tableau implicite (${act} élément(s) dans le tas)`;
    }

    // Met à jour le tableau en place si même longueur, sinon reconstruit la rangée
    const rowEl = stageEl.querySelector(".a8-row");
    if (rowEl) {
      const existingCells = rowEl.querySelectorAll(".mem-cell");
      if (existingCells.length !== heap.length) {
        rowEl.innerHTML = heap
          .map((v, i) => {
            const isSorted = state.sorted_from !== null && i >= state.sorted_from;
            const isA = i === state.hi_a;
            const isB = i === state.hi_b;
            const cls = isSorted ? "is-sorted" : isA ? "is-active" : isB ? "is-compared" : "";
            const tag = isSorted
              ? '<span class="pill green">trié</span>'
              : isA
                ? '<span class="pill amber">actif</span>'
                : isB
                  ? '<span class="pill blue">comparé</span>'
                  : "&nbsp;";
            return `<td class="mem-cell ${cls}" data-a8-cell="${i}">
              <div class="mem-idx">idx ${i}</div>
              <div class="mem-val" data-a8-val="${i}">${v}</div>
              <div class="mem-tag" data-a8-tag="${i}">${tag}</div>
            </td>`;
          })
          .join("");
      } else {
        heap.forEach((v, i) => {
          const cell = existingCells[i];
          const isSorted = state.sorted_from !== null && i >= state.sorted_from;
          const isA = i === state.hi_a;
          const isB = i === state.hi_b;
          cell.classList.toggle("is-sorted", isSorted);
          cell.classList.toggle("is-active", !isSorted && isA);
          cell.classList.toggle("is-compared", !isSorted && !isA && isB);

          const valEl = cell.querySelector(`[data-a8-val="${i}"]`);
          const tagEl = cell.querySelector(`[data-a8-tag="${i}"]`);
          if (valEl && valEl.textContent !== String(v)) {
            valEl.textContent = String(v);
            triggerValPop(valEl);
          }
          if (tagEl) {
            tagEl.innerHTML = isSorted
              ? '<span class="pill green">trié</span>'
              : isA
                ? '<span class="pill amber">actif</span>'
                : isB
                  ? '<span class="pill blue">comparé</span>'
                  : "&nbsp;";
          }
        });
      }
    }
  }

  /* =====================================================================
     A.9 - Dijkstra Togo (carte SVG persistante + curseur + FLIP Min-Heap)
     ===================================================================== */
  const A9_POS = {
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

  function renderA9(state) {
    const settled = new Set(state.settled || []);
    const frontier = new Set(state.frontier || []);

    let svg = '<div><div class="svg-wrap"><svg viewBox="0 0 515 426" width="515">';
    (state.edges || []).forEach((e, idx) => {
      const p1 = A9_POS[e.u];
      const p2 = A9_POS[e.v];
      const bothSettled = settled.has(e.u) && settled.has(e.v);
      const isTreeEdge =
        state.prec && (state.prec[e.v] === e.u || state.prec[e.u] === e.v);
      const stroke = isTreeEdge ? T.green : bothSettled ? T.ink3 : T.ruleStrong;
      svg += `<line class="svg-edge a9-edge-${idx}" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="${isTreeEdge ? 2.8 : 1.5}"/>`;
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      svg += `<rect x="${mx - 17}" y="${my - 9}" width="34" height="17" rx="3" fill="${T.paper}" stroke="${T.rule}"/>`;
      svg += `<text x="${mx}" y="${my + 3}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="10.5" font-weight="600" fill="${T.ink2}">${e.w}</text>`;
    });

    (state.cities || []).forEach((c) => {
      const p = A9_POS[c];
      const isAct = c === state.active;
      const isSet = settled.has(c);
      const isFront = frontier.has(c);
      let fill = T.paper;
      let stroke = T.ruleStrong;
      if (isFront) {
        fill = T.blueSoft;
        stroke = T.blueLine;
      }
      if (isSet) {
        fill = T.greenSoft;
        stroke = T.green;
      }
      if (isAct) {
        fill = T.amberSoft;
        stroke = T.amber;
      }

      const dVal = state.dist[c];
      const dTxt = dVal === null || dVal === undefined ? "∞" : `${dVal} km`;
      svg += `<rect class="svg-shape a9-city-box" data-city="${esc(c)}" x="${p.x - 48}" y="${p.y - 20}" width="96" height="40" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="${isAct ? 2.4 : 1.4}"/>`;
      svg += `<text x="${p.x}" y="${p.y - 2}" text-anchor="middle" font-family="${esc(T.fontSans)}" font-size="12.5" font-weight="700" fill="${T.ink}">${esc(c)}</text>`;
      svg += `<text class="a9-city-dist" data-city="${esc(c)}" x="${p.x}" y="${p.y + 13}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="10.5" font-weight="600" fill="${dVal === null ? T.ink3 : T.green}">${dTxt}</text>`;
    });

    const actPos = state.active ? A9_POS[state.active] : A9_POS.Lomé;
    svg += `<g class="svg-glide a9-cursor" style="transform:translate(${actPos.x}px, ${actPos.y}px);opacity:${state.active ? 1 : 0}">
      <rect class="active-pulse" x="-52" y="-24" width="104" height="48" rx="7" fill="none" stroke="${T.amber}" stroke-width="2" stroke-dasharray="4 3"/>
    </g>`;

    svg += "</svg></div></div>";

    const heapBadges = (state.heap || []).length
      ? state.heap
          .map(
            (hItem) =>
              `<span class="pill blue" data-flip-id="heap-${esc(hItem.city)}">(${hItem.d} km, ${esc(hItem.city)})</span>`
          )
          .join("")
      : '<span class="pill gray" data-flip-id="heap-empty">Min-Heap vide</span>';

    const distRows = (state.cities || [])
      .map((c) => {
        const dv = state.dist[c];
        const st =
          c === state.active
            ? '<span class="pill amber">actif</span>'
            : settled.has(c)
              ? '<span class="pill green">fixé</span>'
              : frontier.has(c)
                ? '<span class="pill blue">tas</span>'
                : '<span class="pill gray">∞</span>';
        return `<tr data-a9-row="${esc(c)}"><td><strong>${esc(c)}</strong></td><td class="mono">${dv === null ? "∞" : dv + " km"}</td><td>${esc(state.prec[c] || "—")}</td><td>${st}</td></tr>`;
      })
      .join("");

    const right = `<div class="dijkstra-side">
      <div class="subpanel">
        <div class="subpanel-title">Min-Heap (priorité par distance minimale)</div>
        <div class="heap-badges a9-heap">${heapBadges}</div>
      </div>
      <div class="subpanel">
        <table class="data-table"><thead><tr><th>Ville</th><th>Dist.</th><th>Précédent</th><th>État</th></tr></thead><tbody class="a9-tbody">${distRows}</tbody></table>
      </div>
    </div>`;

    let finalHtml = "";
    if (state.final_routes) {
      const rRows = state.final_routes
        .map(
          (r) =>
            `<tr><td><strong>Lomé → ${esc(r.target)}</strong></td><td class="mono">${r.dist} km</td><td>${esc(r.path)}</td></tr>`
        )
        .join("");
      finalHtml = `<div class="subpanel">
        <div class="subpanel-title">Itinéraires optimaux retenus par le script a9</div>
        <table class="data-table"><thead><tr><th>Trajet</th><th>Distance</th><th>Chemin</th></tr></thead><tbody>${rRows}</tbody></table>
      </div>`;
    }
    return `<div class="two-col">${svg}${right}</div><div class="a9-final-slot">${finalHtml}</div>`;
  }

  function updateA9(stageEl, state) {
    if (stageEl.dataset.stageMode !== "a9") {
      stageEl.dataset.stageMode = "a9";
      stageEl.innerHTML = renderA9(state);
      return;
    }

    const settled = new Set(state.settled || []);
    const frontier = new Set(state.frontier || []);

    (state.edges || []).forEach((e, idx) => {
      const edge = stageEl.querySelector(`.a9-edge-${idx}`);
      if (!edge) return;
      const bothSettled = settled.has(e.u) && settled.has(e.v);
      const isTreeEdge =
        state.prec && (state.prec[e.v] === e.u || state.prec[e.u] === e.v);
      edge.setAttribute("stroke", isTreeEdge ? T.green : bothSettled ? T.ink3 : T.ruleStrong);
      edge.setAttribute("stroke-width", isTreeEdge ? "2.8" : "1.5");
    });

    (state.cities || []).forEach((c) => {
      const isAct = c === state.active;
      const isSet = settled.has(c);
      const isFront = frontier.has(c);
      let fill = T.paper;
      let stroke = T.ruleStrong;
      if (isFront) {
        fill = T.blueSoft;
        stroke = T.blueLine;
      }
      if (isSet) {
        fill = T.greenSoft;
        stroke = T.green;
      }
      if (isAct) {
        fill = T.amberSoft;
        stroke = T.amber;
      }

      const box = stageEl.querySelector(`.a9-city-box[data-city="${c}"]`);
      const distTxtEl = stageEl.querySelector(`.a9-city-dist[data-city="${c}"]`);
      const dVal = state.dist[c];
      const dTxt = dVal === null || dVal === undefined ? "∞" : `${dVal} km`;
      if (box) {
        box.setAttribute("fill", fill);
        box.setAttribute("stroke", stroke);
        box.setAttribute("stroke-width", isAct ? "2.4" : "1.4");
      }
      if (distTxtEl) {
        distTxtEl.textContent = dTxt;
        distTxtEl.setAttribute("fill", dVal === null ? T.ink3 : T.green);
      }
    });

    const cursor = stageEl.querySelector(".a9-cursor");
    if (cursor) {
      if (state.active && A9_POS[state.active]) {
        const p = A9_POS[state.active];
        cursor.style.transform = `translate(${p.x}px, ${p.y}px)`;
        cursor.style.opacity = "1";
      } else {
        cursor.style.opacity = "0";
      }
    }

    const heapEl = stageEl.querySelector(".a9-heap");
    if (heapEl) {
      const heapBadges = (state.heap || []).length
        ? state.heap
            .map(
              (hItem) =>
                `<span class="pill blue" data-flip-id="heap-${esc(hItem.city)}">(${hItem.d} km, ${esc(hItem.city)})</span>`
            )
            .join("")
        : '<span class="pill gray" data-flip-id="heap-empty">Min-Heap vide</span>';
      animateFlipInContainer(heapEl, () => {
        heapEl.innerHTML = heapBadges;
      });
    }

    const tbody = stageEl.querySelector(".a9-tbody");
    if (tbody) {
      tbody.innerHTML = (state.cities || [])
        .map((c) => {
          const dv = state.dist[c];
          const st =
            c === state.active
              ? '<span class="pill amber">actif</span>'
              : settled.has(c)
                ? '<span class="pill green">fixé</span>'
                : frontier.has(c)
                  ? '<span class="pill blue">tas</span>'
                  : '<span class="pill gray">∞</span>';
          return `<tr><td><strong>${esc(c)}</strong></td><td class="mono">${dv === null ? "∞" : dv + " km"}</td><td>${esc(state.prec[c] || "—")}</td><td>${st}</td></tr>`;
        })
        .join("");
    }

    const finalSlot = stageEl.querySelector(".a9-final-slot");
    if (finalSlot) {
      if (state.final_routes) {
        const rRows = state.final_routes
          .map(
            (r) =>
              `<tr><td><strong>Lomé → ${esc(r.target)}</strong></td><td class="mono">${r.dist} km</td><td>${esc(r.path)}</td></tr>`
          )
          .join("");
        finalSlot.innerHTML = `<div class="subpanel">
          <div class="subpanel-title">Itinéraires optimaux retenus par le script a9</div>
          <table class="data-table"><thead><tr><th>Trajet</th><th>Distance</th><th>Chemin</th></tr></thead><tbody>${rRows}</tbody></table>
        </div>`;
      } else {
        finalSlot.innerHTML = "";
      }
    }
  }

  /* =====================================================================
     A.10 - Collisions et Tombstone (transitions mémoire fluides)
     ===================================================================== */
  function _a10CellData(val, i, state) {
    const probeSet = new Set(state.probed || state.probe_path || []);
    let cls = "";
    let badge = "&nbsp;";
    let txt = val;
    if (val === "VIDE") {
      txt = "_";
    }
    if (val === "SUPP") {
      cls = "is-tombstone";
      badge = '<span class="pill red">tombstone</span>';
    } else if (probeSet.has(i)) {
      cls = "is-probed";
      badge = '<span class="pill amber">sondé</span>';
    }
    if (state.kind === "open_insert" && i === state.placed_idx) {
      cls = "is-placed";
      badge = '<span class="pill green">placé</span>';
    }
    if (state.kind === "open_delete" && i === state.found_idx) {
      cls = "is-found";
      badge = '<span class="pill green">trouvé</span>';
    }
    return { cls, badge, txt: String(txt) };
  }

  function renderA10(state) {
    if (state.kind === "chaining") {
      const rows = (state.buckets || [])
        .map((bucket, idx) => {
          const nodes = bucket.length
            ? bucket
                .map(
                  (v) =>
                    `<span class="pill ${bucket.length > 1 ? "green" : "blue"} mono">${v}</span>`
                )
                .join(' <span class="arrow-sep">→</span> ')
            : '<span class="pill gray">NIL</span>';
          return `<div class="bucket-row">
            <span class="sentinel-pill">idx ${idx}</span>
            <span class="arrow-sep">→</span>
            ${nodes}
            ${bucket.length ? ' <span class="arrow-sep">→</span> <span class="pill gray">NIL</span>' : ""}
          </div>`;
        })
        .join("");
      return `<div class="subpanel"><div class="subpanel-title">Chaînage séparé (m = ${state.m}, h(k) = k mod 7)</div>${rows}</div>`;
    }

    const table = state.table || [];
    const cells = table
      .map((val, i) => {
        const d = _a10CellData(val, i, state);
        return `<td class="mem-cell ${d.cls}" data-a10-cell="${i}">
          <div class="mem-idx">idx ${i}</div>
          <div class="mem-val" data-a10-val="${i}">${esc(d.txt)}</div>
          <div class="mem-tag" data-a10-tag="${i}">${d.badge}</div>
        </td>`;
      })
      .join("");

    let alertHtml = "";
    if (state.kind === "open_delete") {
      alertHtml =
        state.found_idx !== null
          ? `<div class="alert-box green">rechercher(17) → TROUVÉ en idx ${state.found_idx} : le marqueur SUPP laisse passer la sonde jusqu'en case 4.</div>`
          : '<div class="alert-box red">rechercher(17) → ABSENT (ERREUR) : la sonde s’arrête sur VIDE en idx 3 et rate 17 en idx 4.</div>';
    }

    return `<div class="subpanel">
      <div class="subpanel-title">Adressage ouvert par sondage linéaire (m = 7)</div>
      <table class="data-table mem-grid"><tbody><tr>${cells}</tr></tbody></table>
    </div>
    <div class="a10-alert-slot">${alertHtml}</div>`;
  }

  function updateA10(stageEl, state) {
    if (state.kind === "chaining") {
      stageEl.dataset.stageMode = "a10-chain";
      stageEl.innerHTML = renderA10(state);
      return;
    }

    if (stageEl.dataset.stageMode !== "a10-open") {
      stageEl.dataset.stageMode = "a10-open";
      stageEl.innerHTML = renderA10(state);
      return;
    }

    const table = state.table || [];
    table.forEach((val, i) => {
      const d = _a10CellData(val, i, state);
      const cell = stageEl.querySelector(`[data-a10-cell="${i}"]`);
      const valEl = stageEl.querySelector(`[data-a10-val="${i}"]`);
      const tagEl = stageEl.querySelector(`[data-a10-tag="${i}"]`);
      if (cell) {
        cell.className = `mem-cell ${d.cls}`;
      }
      if (valEl && valEl.textContent !== d.txt) {
        valEl.textContent = d.txt;
        triggerValPop(valEl);
      }
      if (tagEl) {
        tagEl.innerHTML = d.badge;
      }
    });

    const alertSlot = stageEl.querySelector(".a10-alert-slot");
    if (alertSlot) {
      if (state.kind === "open_delete") {
        alertSlot.innerHTML =
          state.found_idx !== null
            ? `<div class="alert-box green">rechercher(17) → TROUVÉ en idx ${state.found_idx} : le marqueur SUPP laisse passer la sonde jusqu'en case 4.</div>`
            : '<div class="alert-box red">rechercher(17) → ABSENT (ERREUR) : la sonde s’arrête sur VIDE en idx 3 et rate 17 en idx 4.</div>';
      } else {
        alertSlot.innerHTML = "";
      }
    }
  }

  /* =====================================================================
     A.11 - dict, set & Rehashing (tracé progressif de la courbe)
     ===================================================================== */
  function renderA11(state) {
    if (state.kind === "dict_set") {
      const annRows = Object.entries(state.annuaire || {})
        .map(([k, v]) => {
          const hit = k === state.query_key;
          return `<tr class="${hit ? "is-hit" : ""}"><td class="mono">${esc(k)}</td><td>${esc(v)}</td><td>${hit ? '<span class="pill green">Clé trouvée en O(1)</span>' : ""}</td></tr>`;
        })
        .join("");
      const dobSet = new Set(state.doublons || []);
      const insBadges = (state.inscrits || [])
        .map((n) => `<span class="pill ${dobSet.has(n) ? "red" : "blue"} mono">${esc(n)}</span>`)
        .join("");
      return `<div class="two-col">
        <div class="subpanel"><div class="subpanel-title">1 · Annuaire (dict Python)</div><table class="data-table"><thead><tr><th>Clé</th><th>Valeur</th><th>Accès</th></tr></thead><tbody>${annRows}</tbody></table></div>
        <div class="subpanel"><div class="subpanel-title">2 · Détection des doublons en O(n) avec set</div><div class="dup-badges">${insBadges}</div><div class="dup-summary">Doublons détectés : <strong class="mono">${esc((state.doublons || []).join(", "))}</strong></div></div>
      </div>`;
    }

    const events = state.events || [];
    const s = state.summary;
    const w = 700;
    const h = 216;
    const padL = 54;
    const padR = 20;
    const padT = 18;
    const padB = 36;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const yOf = (alpha) => padT + plotH * (1 - Math.min(1, alpha));
    const yBase = yOf(0);

    const ptsArr = [`${padL},${yBase.toFixed(1)}`];
    events.forEach((ev, idx) => {
      const x = padL + ((idx + 1) / events.length) * plotW;
      ptsArr.push(`${x.toFixed(1)},${yOf(ev.alpha_before).toFixed(1)}`);
      ptsArr.push(`${x.toFixed(1)},${yOf(ev.alpha_after).toFixed(1)}`);
    });
    const lastX = padL + plotW;
    const areaPts = `${ptsArr.join(" ")} ${lastX.toFixed(1)},${yBase.toFixed(1)}`;
    const pts = ptsArr.join(" ");

    let svg = `<div class="svg-wrap"><svg viewBox="0 0 ${w} ${h}" width="${w}">`;

    [0.25, 0.5, 0.75, 1.0].forEach((val) => {
      const y = yOf(val);
      const isThresh = val === 0.75;
      svg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="${isThresh ? T.red : T.rule}" ${isThresh ? 'stroke-dasharray="5 4" stroke-width="1.5"' : 'stroke-width="1"'}/>`;
      svg += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="${esc(T.fontMono)}" font-size="10.5" font-weight="${isThresh ? 700 : 500}" fill="${isThresh ? T.red : T.ink3}">${val.toFixed(2).replace(".", ",")}</text>`;
    });

    svg += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="${T.ruleStrong}" stroke-width="1.2"/>`;
    svg += `<line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="${T.ruleStrong}" stroke-width="1.2"/>`;
    svg += `<polygon class="a11-area" fill="rgba(30, 78, 121, 0.09)" points="${areaPts}"/>`;
    svg += `<polyline class="a11-curve" fill="none" stroke="${T.blue}" stroke-width="2.2" points="${pts}"/>`;
    svg += `<text x="${w / 2}" y="${h - 8}" text-anchor="middle" font-family="${esc(T.fontMono)}" font-size="11.5" font-weight="600" fill="${T.ink2}">15 agrandissements successifs · m : 8 → ${s.final_m.toLocaleString("fr-FR")}</text>`;
    svg += "</svg></div>";

    const kpis = `<div class="two-col">
      <div class="subpanel">
        <div class="subpanel-title">Bilan sur ${s.n.toLocaleString("fr-FR")} insertions</div>
        <div class="kpi-row">
          <div class="kpi-cell"><div class="kpi-label">Agrandissements</div><div class="kpi-val">${s.agrandissements}</div></div>
          <div class="kpi-cell"><div class="kpi-label">Réinsertions</div><div class="kpi-val">${s.recopies.toLocaleString("fr-FR")}</div></div>
          <div class="kpi-cell"><div class="kpi-label">Ratio / insertion</div><div class="kpi-val is-green">${s.ratio}</div></div>
        </div>
      </div>
      <div class="alert-box green">Doubler la capacité rend les réinsertions exponentiellement plus rares : complexité amortie en O(1).</div>
    </div>`;
    return svg + kpis;
  }

  function updateA11(stageEl, state) {
    stageEl.dataset.stageMode = `a11-${state.kind}`;
    stageEl.innerHTML = renderA11(state);
    if (state.kind !== "rehashing" || prefersReducedMotion() || typeof requestAnimationFrame !== "function") {
      return;
    }
    const curve = stageEl.querySelector(".a11-curve");
    const area = stageEl.querySelector(".a11-area");
    if (curve && typeof curve.getTotalLength === "function") {
      const len = curve.getTotalLength();
      const dur = Math.round(getAnimMs() * 1.6);
      curve.style.strokeDasharray = `${len}`;
      curve.style.strokeDashoffset = `${len}`;
      curve.style.transition = "none";
      if (area) {
        area.style.opacity = "0";
        area.style.transition = "none";
      }
      requestAnimationFrame(() => {
        void stageEl.offsetWidth;
        curve.style.transition = `stroke-dashoffset ${dur}ms cubic-bezier(0.22, 1, 0.36, 1)`;
        curve.style.strokeDashoffset = "0";
        if (area) {
          area.style.transition = `opacity ${dur}ms ease`;
          area.style.opacity = "1";
        }
      });
    }
  }

  const RENDERERS = {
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

  const STAGE_ENGINE = {
    reset(stageEl) {
      if (stageEl) {
        delete stageEl.dataset.stageMode;
      }
    },
    render(stageEl, demoId, state) {
      if (!stageEl) return;
      switch (demoId) {
        case "a1":
          renderWithFlip(stageEl, renderA1(state), "a1");
          break;
        case "a2":
          updateA2(stageEl, state);
          break;
        case "a3":
          updateA3(stageEl, state);
          break;
        case "a4":
          renderWithFlip(stageEl, renderA4(state), "a4");
          break;
        case "a5":
          updateA5(stageEl, state);
          break;
        case "a6":
          updateA6(stageEl, state);
          break;
        case "a7":
          renderWithFlip(stageEl, renderA7(state), `a7-${state.kind}`);
          break;
        case "a8":
          updateA8(stageEl, state);
          break;
        case "a9":
          updateA9(stageEl, state);
          break;
        case "a10":
          updateA10(stageEl, state);
          break;
        case "a11":
          updateA11(stageEl, state);
          break;
        default: {
          const fn = RENDERERS[demoId];
          stageEl.innerHTML = fn ? fn(state) : "";
        }
      }
    },
  };

  window.RENDERERS = RENDERERS;
  window.STAGE_ENGINE = STAGE_ENGINE;
})();
