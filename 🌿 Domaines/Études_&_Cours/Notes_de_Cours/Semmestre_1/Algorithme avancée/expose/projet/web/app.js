(function () {
  "use strict";

  const state = {
    demos: [],
    activeId: "a1",
    stepIdx: 0,
    isPlaying: false,
    speedMs: 1100,
    timerId: null,
    codeOpen: false,
  };

  const el = {
    nav: document.getElementById("demo-nav"),
    code: document.getElementById("demo-code"),
    chapter: document.getElementById("demo-chapter"),
    title: document.getElementById("demo-title"),
    badges: document.getElementById("complexity-badges"),
    analogy: document.getElementById("demo-analogy"),
    toggleCodeBtn: document.getElementById("toggle-code-btn"),
    codeDrawer: document.getElementById("code-drawer"),
    codeFilename: document.getElementById("code-filename"),
    codeContent: document.getElementById("code-content"),
    stepBadge: document.getElementById("step-badge"),
    stepTitle: document.getElementById("step-title"),
    stepAction: document.getElementById("step-action"),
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

  function getActiveDemo() {
    return state.demos.find((d) => d.id === state.activeId) || state.demos[0];
  }

  function stopPlayback() {
    state.isPlaying = false;
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    el.btnPlay.textContent = "▶ Lecture";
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
    el.btnPlay.textContent = "⏸ Pause";
    state.timerId = setInterval(() => {
      const cur = getActiveDemo();
      if (!cur || state.stepIdx >= cur.steps.length - 1) {
        stopPlayback();
        return;
      }
      state.stepIdx += 1;
      renderStep();
    }, state.speedMs);
  }

  function setSpeedMs(ms) {
    const clamped = Math.max(200, Math.min(3500, Math.round(ms / 50) * 50));
    state.speedMs = clamped;
    el.speedSlider.value = String(clamped);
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
    const strong = document.createElement("strong");
    strong.textContent = "Image concrète : ";
    el.analogy.appendChild(strong);
    el.analogy.appendChild(document.createTextNode(demo.analogy));

    el.codeFilename.textContent = demo.script_file;
    el.codeContent.textContent = demo.source_code;

    el.legend.innerHTML = "";
    demo.legend.forEach((item) => {
      const pill = document.createElement("span");
      pill.className = "legend-pill";
      const dot = document.createElement("span");
      dot.className = `dot ${item.color}`;
      pill.appendChild(dot);
      pill.appendChild(document.createTextNode(item.label));
      el.legend.appendChild(pill);
    });

    el.stepSlider.max = String(Math.max(0, demo.steps.length - 1));
    document.querySelectorAll(".nav-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.id === demo.id);
    });
  }

  function renderStep() {
    const demo = getActiveDemo();
    if (!demo) return;
    const total = demo.steps.length;
    const idx = Math.max(0, Math.min(total - 1, state.stepIdx));
    state.stepIdx = idx;
    const step = demo.steps[idx];

    el.stepBadge.textContent = `Étape ${idx + 1} / ${total}`;
    el.stepTitle.textContent = step.title;
    el.stepAction.textContent = step.action;
    el.insight.textContent = `À retenir : ${step.insight}`;

    el.stepSlider.value = String(idx);
    el.stepCounter.textContent = `${idx + 1} / ${total}`;
    el.btnFirst.disabled = idx === 0;
    el.btnPrev.disabled = idx === 0;
    el.btnNext.disabled = idx === total - 1;
    el.btnLast.disabled = idx === total - 1;

    const renderer = window.RENDERERS && window.RENDERERS[demo.id];
    el.stage.innerHTML = renderer ? renderer(step.state) : "";
  }

  function selectDemo(id) {
    stopPlayback();
    state.activeId = id;
    state.stepIdx = 0;
    if (window.location.hash !== `#${id}`) {
      history.replaceState(null, "", `#${id}`);
    }
    const demo = getActiveDemo();
    if (demo) {
      renderDemoHeader(demo);
      renderStep();
    }
  }

  function toggleCode() {
    state.codeOpen = !state.codeOpen;
    el.codeDrawer.classList.toggle("hidden", !state.codeOpen);
    el.toggleCodeBtn.textContent = state.codeOpen ? "Masquer le code" : "Voir code Python";
  }

  function bindEvents() {
    el.btnFirst.addEventListener("click", () => { stopPlayback(); state.stepIdx = 0; renderStep(); });
    el.btnPrev.addEventListener("click", () => { stopPlayback(); state.stepIdx -= 1; renderStep(); });
    el.btnNext.addEventListener("click", () => {
      stopPlayback();
      state.stepIdx += 1;
      renderStep();
    });
    el.btnLast.addEventListener("click", () => {
      stopPlayback();
      const d = getActiveDemo();
      if (d) { state.stepIdx = d.steps.length - 1; renderStep(); }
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

    el.toggleCodeBtn.addEventListener("click", toggleCode);

    document.addEventListener("keydown", (ev) => {
      if (ev.target && ev.target.tagName === "INPUT" && ev.target.type === "range") {
        if (ev.code === "Space") { ev.preventDefault(); state.isPlaying ? stopPlayback() : startPlayback(); }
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
      } else if (ev.key === "+" || ev.key === "=") {
        setSpeedMs(state.speedMs - 200);
      } else if (ev.key === "-") {
        setSpeedMs(state.speedMs + 200);
      } else if (ev.key.toLowerCase() === "c") {
        toggleCode();
      }
    });
  }

  async function init() {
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
      el.stage.innerHTML = `<div class="alert-box red">Erreur de chargement des données : ${err}</div>`;
    }
  }

  init();
})();
