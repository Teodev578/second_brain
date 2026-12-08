(function () {
  "use strict";

  const ICON_PLAY =
    '<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><polygon points="4.5,3 13,8 4.5,13" /></svg><span>Lecture</span>';
  const ICON_PAUSE =
    '<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.5" y="3" width="3" height="10" rx="0.6" /><rect x="9.5" y="3" width="3" height="10" rx="0.6" /></svg><span>Pause</span>';

  const PYTHON_KEYWORDS = new Set([
    "False", "None", "True", "and", "as", "assert", "async", "await",
    "break", "class", "continue", "def", "del", "elif", "else", "except",
    "finally", "for", "from", "global", "if", "import", "in", "is",
    "lambda", "nonlocal", "not", "or", "pass", "raise", "return", "try",
    "while", "with", "yield",
  ]);

  const PYTHON_BUILTINS = new Set([
    "abs", "all", "any", "bool", "dict", "enumerate", "float", "int",
    "len", "list", "max", "min", "print", "range", "reversed", "round",
    "set", "sorted", "str", "sum", "tuple", "type", "zip", "self",
  ]);

  const PY_TOKEN_RE =
    /(#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|@[A-Za-z_]\w*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;

  const state = {
    demos: [],
    activeId: "a1",
    stepIdx: 0,
    isPlaying: false,
    speedMs: 1100,
    timerId: null,
    codeOpen: typeof window !== "undefined" ? window.innerWidth >= 1160 : true,
    sidebarOpen: false,
    lastRenderedDemo: "",
    prevState: null,
    copyTimerId: null,
  };

  const el = {
    shell: document.getElementById("app-shell"),
    mainSplit: document.getElementById("main-split"),
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebar-backdrop"),
    toggleSidebarBtn: document.getElementById("toggle-sidebar-btn"),
    closeSidebarBtn: document.getElementById("close-sidebar-btn"),
    nav: document.getElementById("demo-nav"),
    code: document.getElementById("demo-code"),
    chapter: document.getElementById("demo-chapter"),
    title: document.getElementById("demo-title"),
    badges: document.getElementById("complexity-badges"),
    analogy: document.getElementById("demo-analogy"),
    toggleCodeBtn: document.getElementById("toggle-code-btn"),
    codeDrawer: document.getElementById("code-drawer"),
    codePre: document.querySelector(".code-pre"),
    codeFilename: document.getElementById("code-filename"),
    codeContent: document.getElementById("code-content"),
    copyCodeBtn: document.getElementById("copy-code-btn"),
    closeCodeBtn: document.getElementById("close-code-btn"),
    stepBadge: document.getElementById("step-badge"),
    stepTitle: document.getElementById("step-title"),
    stepAction: document.getElementById("step-action"),
    stepCodeCall: document.getElementById("step-code-call"),
    stepVars: document.getElementById("step-vars"),
    playbackProgress: document.getElementById("playback-progress"),
    stage: document.getElementById("visual-stage"),
    legend: document.getElementById("legend-bar"),
    insight: document.getElementById("step-insight"),
    btnFirst: document.getElementById("btn-first"),
    btnPrev: document.getElementById("btn-prev"),
    btnPlay: document.getElementById("btn-play"),
    btnNext: document.getElementById("btn-next"),
    btnLast: document.getElementById("btn-last"),
    stepSlider: document.getElementById("step-slider"),
    stepCounter: document.getElementById("step-counter"),
    speedSlider: document.getElementById("speed-slider"),
    speedValue: document.getElementById("speed-value"),
    speedChips: Array.from(document.querySelectorAll(".btn-chip")),
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlightPython(src) {
    const text = String(src || "");
    const lines = [""];
    let lastIndex = 0;

    function pushSegment(segment, cls) {
      const parts = segment.split("\n");
      parts.forEach((part, idx) => {
        if (idx > 0) lines.push("");
        if (!part) return;
        const escaped = escapeHtml(part);
        lines[lines.length - 1] += cls
          ? `<span class="${cls}">${escaped}</span>`
          : escaped;
      });
    }

    PY_TOKEN_RE.lastIndex = 0;
    let match;
    while ((match = PY_TOKEN_RE.exec(text)) !== null) {
      if (match.index > lastIndex) {
        pushSegment(text.slice(lastIndex, match.index), null);
      }
      const tok = match[0];
      let cls = null;
      if (tok.startsWith("#")) {
        cls = "tok-com";
      } else if (tok.startsWith('"') || tok.startsWith("'")) {
        cls = "tok-str";
      } else if (tok.startsWith("@")) {
        cls = "tok-dec";
      } else if (/^\d/.test(tok)) {
        cls = "tok-num";
      } else if (PYTHON_KEYWORDS.has(tok)) {
        cls = "tok-kw";
      } else if (PYTHON_BUILTINS.has(tok)) {
        cls = "tok-bi";
      } else if (text[PY_TOKEN_RE.lastIndex] === "(") {
        cls = "tok-fn";
      }
      pushSegment(tok, cls);
      lastIndex = PY_TOKEN_RE.lastIndex;
    }

    if (lastIndex < text.length) {
      pushSegment(text.slice(lastIndex), null);
    }

    return lines
      .map(
        (lineHtml, i) =>
          `<span class="code-line" data-line="${i + 1}"><span class="code-ln">${i + 1}</span>${lineHtml}</span>`
      )
      .join("");
  }

  function syncCodeHighlight(codeLines) {
    if (!el.codeContent) return;
    el.codeContent.querySelectorAll(".code-line.is-exec").forEach((node) => {
      node.classList.remove("is-exec", "is-exec-first");
    });

    const activeLines = Array.isArray(codeLines) ? codeLines : [];
    if (el.codePre) {
      el.codePre.classList.toggle("has-exec", activeLines.length > 0);
    }

    if (activeLines.length === 0) return;

    let firstEl = null;
    activeLines.forEach((lineNum) => {
      const lineEl = el.codeContent.querySelector(`.code-line[data-line="${lineNum}"]`);
      if (lineEl) {
        lineEl.classList.add("is-exec");
        if (!firstEl) {
          firstEl = lineEl;
        }
      }
    });

    if (firstEl) {
      firstEl.classList.add("is-exec-first");
      if (state.codeOpen) {
        firstEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }

  function updateRangeFill(input) {
    if (!input) return;
    const min = Number(input.min || 0);
    const max = Number(input.max || 0);
    const val = Number(input.value || 0);
    const span = max - min;
    const pct = span > 0 ? ((val - min) / span) * 100 : 0;
    input.style.setProperty("--fill-pct", `${Math.max(0, Math.min(100, pct)).toFixed(2)}%`);
  }

  function padTwo(n) {
    return String(n).padStart(2, "0");
  }

  function getActiveDemo() {
    return state.demos.find((d) => d.id === state.activeId) || state.demos[0];
  }

  function resetPlaybackProgress() {
    if (!el.playbackProgress) return;
    el.playbackProgress.style.transition = "none";
    el.playbackProgress.style.transform = "scaleX(0)";
  }

  function restartPlaybackProgress() {
    if (!el.playbackProgress) return;
    el.playbackProgress.style.transition = "none";
    el.playbackProgress.style.transform = "scaleX(0)";
    void el.playbackProgress.offsetWidth;
    el.playbackProgress.style.transition = `transform ${state.speedMs}ms linear`;
    el.playbackProgress.style.transform = "scaleX(1)";
  }

  function stopPlayback() {
    state.isPlaying = false;
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    el.btnPlay.innerHTML = ICON_PLAY;
    el.btnPlay.classList.remove("is-playing");
    resetPlaybackProgress();
  }

  function startPlayback() {
    const demo = getActiveDemo();
    if (!demo) return;
    if (state.stepIdx >= demo.steps.length - 1) {
      state.stepIdx = 0;
      renderStep();
    }
    stopPlayback();
    state.isPlaying = true;
    el.btnPlay.innerHTML = ICON_PAUSE;
    el.btnPlay.classList.add("is-playing");
    restartPlaybackProgress();
    state.timerId = setInterval(() => {
      const cur = getActiveDemo();
      if (!cur || state.stepIdx >= cur.steps.length - 1) {
        stopPlayback();
        return;
      }
      state.stepIdx += 1;
      renderStep();
      if (state.stepIdx >= cur.steps.length - 1) {
        stopPlayback();
      } else {
        restartPlaybackProgress();
      }
    }, state.speedMs);
  }

  function setSpeedMs(ms) {
    const clamped = Math.max(200, Math.min(3500, Math.round(ms / 50) * 50));
    state.speedMs = clamped;
    const animMs = Math.max(180, Math.min(520, Math.round(clamped * 0.48)));
    document.documentElement.style.setProperty("--anim-ms", `${animMs}ms`);

    el.speedSlider.value = String(clamped);
    updateRangeFill(el.speedSlider);
    el.speedValue.textContent = `${(clamped / 1000).toFixed(2).replace(".", ",")} s`;
    el.speedChips.forEach((chip) => {
      chip.classList.toggle("active", Number(chip.dataset.ms) === clamped);
    });
    if (state.isPlaying) {
      startPlayback();
    }
  }

  function buildNav() {
    el.nav.innerHTML = "";
    const groups = new Map();
    state.demos.forEach((d) => {
      if (!groups.has(d.chapter)) groups.set(d.chapter, []);
      groups.get(d.chapter).push(d);
    });

    groups.forEach((items, chapter) => {
      const groupDiv = document.createElement("div");
      groupDiv.className = "nav-group";

      const title = document.createElement("div");
      title.className = "nav-group-title";
      title.textContent = chapter;
      groupDiv.appendChild(title);

      items.forEach((d) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nav-item" + (d.id === state.activeId ? " active" : "");
        btn.dataset.id = d.id;

        const codeSpan = document.createElement("span");
        codeSpan.className = "nav-code";
        codeSpan.textContent = d.code;

        const labelSpan = document.createElement("span");
        labelSpan.textContent = d.title;

        btn.appendChild(codeSpan);
        btn.appendChild(labelSpan);
        btn.addEventListener("click", () => selectDemo(d.id));
        groupDiv.appendChild(btn);
      });

      el.nav.appendChild(groupDiv);
    });
  }

  function renderDemoHeader(demo) {
    el.code.textContent = demo.code;
    el.chapter.textContent = demo.chapter;
    el.title.textContent = demo.title;

    el.badges.innerHTML = "";
    demo.complexity.forEach((txt) => {
      const span = document.createElement("span");
      span.className = "badge";
      span.textContent = txt;
      el.badges.appendChild(span);
    });

    el.analogy.innerHTML = "";
    const tag = document.createElement("span");
    tag.className = "analogy-tag";
    tag.textContent = "Analogie";
    const body = document.createElement("span");
    body.textContent = demo.analogy;
    el.analogy.appendChild(tag);
    el.analogy.appendChild(body);

    el.codeFilename.textContent = demo.script_file;
    el.codeContent.innerHTML = highlightPython(demo.source_code);

    el.legend.innerHTML = "";
    demo.legend.forEach((item) => {
      const itemEl = document.createElement("span");
      itemEl.className = "legend-item";
      const dot = document.createElement("span");
      dot.className = `dot ${item.color}`;
      itemEl.appendChild(dot);
      itemEl.appendChild(document.createTextNode(item.label));
      el.legend.appendChild(itemEl);
    });

    el.stepSlider.max = String(Math.max(0, demo.steps.length - 1));
    document.querySelectorAll(".nav-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.id === demo.id);
    });
  }

  function renderVarsStrip(varsObj) {
    if (!el.stepVars) return;
    el.stepVars.innerHTML = "";
    if (!varsObj || typeof varsObj !== "object") return;
    Object.entries(varsObj).forEach(([k, v]) => {
      const chip = document.createElement("span");
      chip.className = "var-chip";
      const kSpan = document.createElement("span");
      kSpan.className = "var-key";
      kSpan.textContent = `${k} =`;
      const vSpan = document.createElement("span");
      vSpan.className = "var-val";
      vSpan.textContent = String(v);
      chip.appendChild(kSpan);
      chip.appendChild(vSpan);
      el.stepVars.appendChild(chip);
    });
  }

  function renderStep() {
    const demo = getActiveDemo();
    if (!demo) return;
    const total = demo.steps.length;
    const idx = Math.max(0, Math.min(total - 1, state.stepIdx));
    state.stepIdx = idx;
    const step = demo.steps[idx];

    el.stepBadge.textContent = `${padTwo(idx + 1)} / ${padTwo(total)}`;
    el.stepTitle.textContent = step.title;
    el.stepAction.textContent = step.action;

    if (el.stepCodeCall) {
      el.stepCodeCall.textContent = step.code_call || "";
      el.stepCodeCall.style.display = step.code_call ? "" : "none";
    }
    renderVarsStrip(step.vars);

    el.insight.innerHTML = "";
    const insightTag = document.createElement("span");
    insightTag.className = "insight-tag";
    insightTag.textContent = "À retenir";
    const insightBody = document.createElement("span");
    insightBody.textContent = step.insight;
    el.insight.appendChild(insightTag);
    el.insight.appendChild(insightBody);

    el.stepSlider.value = String(idx);
    updateRangeFill(el.stepSlider);
    el.stepCounter.textContent = `${idx + 1} / ${total}`;
    el.btnFirst.disabled = idx === 0;
    el.btnPrev.disabled = idx === 0;
    el.btnNext.disabled = idx === total - 1;
    el.btnLast.disabled = idx === total - 1;

    syncCodeHighlight(step.code_lines);

    if (window.STAGE_ENGINE) {
      window.STAGE_ENGINE.render(el.stage, demo.id, step.state, state.prevState);
    } else if (window.RENDERERS && window.RENDERERS[demo.id]) {
      el.stage.innerHTML = window.RENDERERS[demo.id](step.state);
    }

    if (state.lastRenderedDemo !== demo.id) {
      state.lastRenderedDemo = demo.id;
      el.stage.classList.remove("stage-enter");
      void el.stage.offsetWidth;
      el.stage.classList.add("stage-enter");
    }

    state.prevState = step.state;
  }

  function selectDemo(id) {
    stopPlayback();
    state.activeId = id;
    state.stepIdx = 0;
    state.prevState = null;
    if (window.STAGE_ENGINE) {
      window.STAGE_ENGINE.reset(el.stage);
    }
    if (window.location.hash !== `#${id}`) {
      history.replaceState(null, "", `#${id}`);
    }
    const demo = getActiveDemo();
    if (demo) {
      renderDemoHeader(demo);
      renderStep();
    }
    if (state.sidebarOpen) {
      toggleSidebar(false);
    }
  }

  function applyCodePaneState() {
    if (el.mainSplit) {
      el.mainSplit.classList.toggle("code-closed", !state.codeOpen);
    }
    el.codeDrawer.classList.toggle("hidden", !state.codeOpen);
    el.toggleCodeBtn.classList.toggle("active", state.codeOpen);
    el.toggleCodeBtn.setAttribute("aria-expanded", String(state.codeOpen));
    const label = el.toggleCodeBtn.querySelector("span");
    if (label) {
      label.textContent = state.codeOpen ? "Masquer le code" : "Code Python";
    }
  }

  function toggleCode(forceState) {
    state.codeOpen = typeof forceState === "boolean" ? forceState : !state.codeOpen;
    applyCodePaneState();
    if (state.codeOpen) {
      const demo = getActiveDemo();
      const step = demo && demo.steps[state.stepIdx];
      if (step) syncCodeHighlight(step.code_lines);
    }
  }

  function toggleSidebar(forceState) {
    state.sidebarOpen =
      typeof forceState === "boolean" ? forceState : !state.sidebarOpen;
    el.shell.classList.toggle("sidebar-open", state.sidebarOpen);
    if (el.toggleSidebarBtn) {
      el.toggleSidebarBtn.classList.toggle("active", state.sidebarOpen);
      el.toggleSidebarBtn.setAttribute("aria-expanded", String(state.sidebarOpen));
      el.toggleSidebarBtn.title = state.sidebarOpen
        ? "Fermer la barre latérale des annexes (F)"
        : "Ouvrir la barre latérale des annexes (F)";
    }
    if (el.sidebarBackdrop) {
      el.sidebarBackdrop.setAttribute("aria-hidden", String(!state.sidebarOpen));
    }
    if (state.sidebarOpen && el.nav) {
      const activeNav = el.nav.querySelector(".nav-item.active");
      if (activeNav) {
        activeNav.scrollIntoView({ block: "nearest" });
      }
    }
  }

  async function copyActiveCode() {
    const demo = getActiveDemo();
    if (!demo || !demo.source_code) return;
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(demo.source_code);
        copied = true;
      }
    } catch (_) {
      copied = false;
    }
    if (!copied) {
      const ta = document.createElement("textarea");
      ta.value = demo.source_code;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        copied = document.execCommand("copy");
      } catch (_) {
        copied = false;
      }
      document.body.removeChild(ta);
    }
    if (copied && el.copyCodeBtn) {
      el.copyCodeBtn.textContent = "Copié";
      if (state.copyTimerId !== null) clearTimeout(state.copyTimerId);
      state.copyTimerId = setTimeout(() => {
        el.copyCodeBtn.textContent = "Copier";
        state.copyTimerId = null;
      }, 1500);
    }
  }

  function bindEvents() {
    el.btnFirst.addEventListener("click", () => {
      stopPlayback();
      state.stepIdx = 0;
      renderStep();
    });
    el.btnPrev.addEventListener("click", () => {
      stopPlayback();
      state.stepIdx -= 1;
      renderStep();
    });
    el.btnNext.addEventListener("click", () => {
      stopPlayback();
      state.stepIdx += 1;
      renderStep();
    });
    el.btnLast.addEventListener("click", () => {
      stopPlayback();
      const d = getActiveDemo();
      if (d) {
        state.stepIdx = d.steps.length - 1;
        renderStep();
      }
    });
    el.btnPlay.addEventListener("click", () => {
      if (state.isPlaying) stopPlayback();
      else startPlayback();
    });

    el.stepSlider.addEventListener("input", (ev) => {
      stopPlayback();
      state.stepIdx = Number(ev.target.value);
      renderStep();
    });

    el.speedSlider.addEventListener("input", (ev) => {
      setSpeedMs(Number(ev.target.value));
    });

    el.speedChips.forEach((chip) => {
      chip.addEventListener("click", () => setSpeedMs(Number(chip.dataset.ms)));
    });

    el.toggleCodeBtn.addEventListener("click", () => toggleCode());
    if (el.closeCodeBtn) {
      el.closeCodeBtn.addEventListener("click", () => toggleCode(false));
    }
    if (el.copyCodeBtn) {
      el.copyCodeBtn.addEventListener("click", copyActiveCode);
    }
    if (el.toggleSidebarBtn) {
      el.toggleSidebarBtn.addEventListener("click", () => toggleSidebar());
    }
    if (el.closeSidebarBtn) {
      el.closeSidebarBtn.addEventListener("click", () => toggleSidebar(false));
    }
    if (el.sidebarBackdrop) {
      el.sidebarBackdrop.addEventListener("click", () => toggleSidebar(false));
    }

    document.addEventListener("keydown", (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;

      if (ev.key === "Escape" && state.sidebarOpen) {
        ev.preventDefault();
        toggleSidebar(false);
        return;
      }

      if (ev.target && ev.target.tagName === "INPUT" && ev.target.type === "range") {
        if (ev.code === "Space") {
          ev.preventDefault();
          state.isPlaying ? stopPlayback() : startPlayback();
        }
        return;
      }

      if (ev.code === "Space") {
        ev.preventDefault();
        state.isPlaying ? stopPlayback() : startPlayback();
      } else if (ev.key === "ArrowRight") {
        ev.preventDefault();
        stopPlayback();
        state.stepIdx += 1;
        renderStep();
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        stopPlayback();
        state.stepIdx -= 1;
        renderStep();
      } else if (ev.key === "Home") {
        ev.preventDefault();
        stopPlayback();
        state.stepIdx = 0;
        renderStep();
      } else if (ev.key === "End") {
        ev.preventDefault();
        stopPlayback();
        const d = getActiveDemo();
        if (d) {
          state.stepIdx = d.steps.length - 1;
          renderStep();
        }
      } else if (ev.key === "+" || ev.key === "=") {
        setSpeedMs(state.speedMs - 200);
      } else if (ev.key === "-") {
        setSpeedMs(state.speedMs + 200);
      } else if (ev.key.toLowerCase() === "c") {
        toggleCode();
      } else if (ev.key.toLowerCase() === "f") {
        toggleSidebar();
      }
    });
  }

  async function init() {
    applyCodePaneState();
    bindEvents();
    try {
      const [cfgRes, demosRes] = await Promise.all([
        fetch("/api/config"),
        fetch("/api/demos"),
      ]);
      const cfg = await cfgRes.json();
      state.demos = await demosRes.json();

      if (cfg && typeof cfg.default_speed_ms === "number") {
        setSpeedMs(cfg.default_speed_ms);
      } else {
        setSpeedMs(1100);
      }

      const hashId = window.location.hash.replace("#", "").toLowerCase();
      if (state.demos.some((d) => d.id === hashId)) {
        state.activeId = hashId;
      } else if (state.demos.length > 0) {
        state.activeId = state.demos[0].id;
      }

      buildNav();
      const active = getActiveDemo();
      if (active) {
        renderDemoHeader(active);
        renderStep();
      }
    } catch (err) {
      el.stage.innerHTML = `<div class="alert-box red">Erreur de chargement des données : ${escapeHtml(err)}</div>`;
    }
  }

  init();
})();
