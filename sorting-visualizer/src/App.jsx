import React, { useEffect, useMemo, useRef, useState } from "react";
import { setupCanvas, drawBars } from "./canvas/drawBars.js";
import { createPlayer } from "./engine/player.js";

import { bubbleSteps } from "./algorithms/bubble.js";
import { selectionSteps } from "./algorithms/selection.js";
import { insertionSteps } from "./algorithms/insertion.js";
import { quickSteps } from "./algorithms/quick.js";
import { mergeSteps } from "./algorithms/merge.js";

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function makeArray(n, maxHeight = 440) {
  return Array.from({ length: n }, () => randInt(12, maxHeight - 20));
}

function getAlgoMeta(key) {
  const map = {
    bubble: { name: "Bubble", best: "n", avg: "n²", worst: "n²", stable: "Yes" },
    selection: { name: "Selection", best: "n²", avg: "n²", worst: "n²", stable: "No" },
    insertion: { name: "Insertion", best: "n", avg: "n²", worst: "n²", stable: "Yes" },
    quick: { name: "Quick", best: "n log n", avg: "n log n", worst: "n²", stable: "No" },
    merge: { name: "Merge", best: "n log n", avg: "n log n", worst: "n log n", stable: "Yes" },
  };
  return map[key] ?? map.bubble;
}

export default function App() {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);

  const [theme, setTheme] = useState("dark");

  const [size, setSize] = useState(70);
  const [speed, setSpeed] = useState(18);
  const [algo, setAlgo] = useState("quick");

  // React state for rendering
  const [arr, setArr] = useState(() => makeArray(70));
  // Ref that the player will ALWAYS read from (fixes stale state bug)
  const arrRef = useRef(arr);

  // Keep ref synced if anything else updates arr
  useEffect(() => {
    arrRef.current = arr;
  }, [arr]);

  // Use this setter everywhere so the player sees updates immediately
  const setArray = (a) => {
    arrRef.current = a;
    setArr(a);
  };

  const [highlight, setHighlight] = useState({
    i: null,
    j: null,
    pivot: null,
    sortedFrom: null,
  });

  // KPI counters
  const [comparisons, setComparisons] = useState(0);
  const [swaps, setSwaps] = useState(0);
  const [writes, setWrites] = useState(0);

  const stepsRef = useRef([]); // store current step list

  // Create player once; it reads from arrRef.current so it's never stale
  const player = useMemo(
    () =>
      createPlayer({
        getArray: () => arrRef.current,
        setArray,
        onHighlight: (h) => setHighlight(h),
      }),
    []
  );

  // Theme on document
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Canvas draw (DPR aware)
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    function render() {
      const rect = wrap.getBoundingClientRect();
      const cssW = rect.width;
      const cssH = 460;

      const ctx = setupCanvas(canvas, cssW, cssH);
      drawBars(ctx, cssW, cssH, arr, highlight);
    }

    render();
    const ro = new ResizeObserver(render);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [arr, highlight]);

  function resetCounters() {
    setComparisons(0);
    setSwaps(0);
    setWrites(0);
  }

  function clearHighlights() {
    setHighlight({ i: null, j: null, pivot: null, sortedFrom: null });
  }

  function buildStepsForArray(a) {
    const base = a.slice();
    if (algo === "bubble") return bubbleSteps(base);
    if (algo === "selection") return selectionSteps(base);
    if (algo === "insertion") return insertionSteps(base);
    if (algo === "quick") return quickSteps(base);
    if (algo === "merge") return mergeSteps(base);
    return [];
  }

  function newArray() {
    player.pause();
    clearHighlights();
    resetCounters();

    const a = makeArray(size);
    stepsRef.current = [];
    player.setSteps([]);

    setArray(a); // IMPORTANT: updates arrRef + state
  }

  function resetSortStateKeepArray() {
    player.pause();
    clearHighlights();
    resetCounters();
    stepsRef.current = [];
    player.setSteps([]);
  }

  function ensureSteps() {
    if (!stepsRef.current.length) {
      const s = buildStepsForArray(arrRef.current);
      stepsRef.current = s;
      player.setSteps(s);
    }
  }

  function updateCounters(consumed) {
    const s = stepsRef.current;
    const upto = Math.min(consumed, s.length);

    let c = 0, sw = 0, w = 0;
    for (let k = 0; k < upto; k++) {
      const t = s[k].type;
      if (t === "compare") c++;
      else if (t === "swap") sw++;
      else if (t === "set") w++;
    }
    setComparisons(c);
    setSwaps(sw);
    setWrites(w);
  }

  async function play() {
    player.pause();
    clearHighlights();
    resetCounters();

    // Build steps from CURRENT array snapshot
    const s = buildStepsForArray(arrRef.current);
    stepsRef.current = s;
    player.setSteps(s);

    // Update counters while running
    const tick = setInterval(() => {
      const p = player.getProgress();
      updateCounters(p.idx);
      if (!p.running) clearInterval(tick);
    }, 80);

    await player.play({ speedMs: speed });
  }

  function pause() {
    player.pause();
  }

  function stepOnce() {
    ensureSteps();
    player.stepOnce();
    const p = player.getProgress();
    updateCounters(p.idx);
  }

  const progress = player.getProgress();
  const meta = getAlgoMeta(algo);

  let status = "Idle";
  if (progress.running) status = "Running";
  else if (progress.total > 0 && progress.idx >= progress.total) status = "Done";
  else if (progress.total > 0 && progress.idx < progress.total) status = "Paused";

  const dotClass =
    status === "Running" ? "dot running" :
    status === "Done" ? "dot done" :
    status === "Paused" ? "dot paused" :
    "dot idle";

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1 className="title">Sorting Visualizer</h1>
          <div className="subtitle">
            Canvas animations with step-by-step playback. Pick an algorithm, adjust speed, and watch it work.
          </div>
        </div>

        <button
          className="btn btnGhost"
          onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          title="Toggle theme"
        >
          {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
        </button>
      </div>

      <div className="card">
        <div className="controls">
          <div className="controlsGrid">
            {/* Playback */}
            <div className="group">
              <div className="groupTitle">
                <span>Playback</span>
                <span className="chip">
                  <span className={dotClass}></span>
                  {status}
                  {progress.total ? (
                    <span style={{ color: "var(--muted2)" }}>
                      {progress.idx}/{progress.total}
                    </span>
                  ) : null}
                </span>
              </div>

              <div className="row">
                <button className="btn" onClick={newArray}>New array</button>
                <button className="btn btnPrimary" onClick={play} disabled={progress.running}>
                  Play
                </button>
                <button className="btn" onClick={pause}>Pause</button>
                <button className="btn" onClick={stepOnce} disabled={progress.running}>
                  Step
                </button>
              </div>
            </div>

            {/* Algorithm */}
            <div className="group">
              <div className="groupTitle">
                <span>Algorithm</span>
                <span className="chip">
                  <strong style={{ fontWeight: 650 }}>{meta.name}</strong>
                </span>
              </div>

              <div className="field">
                <select
                  className="select"
                  value={algo}
                  onChange={(e) => {
                    setAlgo(e.target.value);
                    resetSortStateKeepArray();
                  }}
                >
                  <option value="quick">Quick sort</option>
                  <option value="merge">Merge sort</option>
                  <option value="insertion">Insertion sort</option>
                  <option value="selection">Selection sort</option>
                  <option value="bubble">Bubble sort</option>
                </select>

                <div className="kpi">
                  <span><strong>Best</strong> O({meta.best})</span>
                  <span><strong>Avg</strong> O({meta.avg})</span>
                  <span><strong>Worst</strong> O({meta.worst})</span>
                  <span><strong>Stable</strong> {meta.stable}</span>
                </div>
              </div>
            </div>

            {/* Settings */}
            <div className="group">
              <div className="groupTitle">
                <span>Settings</span>
                <button className="btn btnGhost" onClick={resetSortStateKeepArray} title="Clear steps / reset status">
                  Reset
                </button>
              </div>

              <div className="field">
                <div className="labelRow">
                  <span className="label">Array size</span>
                  <span className="value">{size}</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="200"
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  onMouseUp={newArray}
                  onTouchEnd={newArray}
                />
              </div>

              <div className="field">
                <div className="labelRow">
                  <span className="label">Speed</span>
                  <span className="value">{speed === 0 ? "Max" : `${speed}ms`}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="200"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="canvasWrap" ref={wrapRef}>
          <canvas ref={canvasRef} />
        </div>

        <div className="footerRow">
          <div className="kpi">
            <span><strong>Comparisons</strong> {comparisons}</span>
            <span><strong>Swaps</strong> {swaps}</span>
            <span><strong>Writes</strong> {writes}</span>
          </div>

          <div className="chip" title="Tip">
            <span className="dot idle"></span>
            Tip: set speed to 0 for max speed, or use Step to understand the logic.
          </div>
        </div>
      </div>
    </div>
  );
}
