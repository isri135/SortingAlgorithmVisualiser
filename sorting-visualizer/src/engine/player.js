export function createPlayer({ getArray, setArray, onHighlight }) {
  let steps = [];
  let idx = 0;
  let running = false;

  let highlight = { i: null, j: null, pivot: null, sortedFrom: null };

  function setSteps(newSteps) {
    steps = newSteps || [];
    idx = 0;
    running = false;
    highlight = { i: null, j: null, pivot: null, sortedFrom: null };
    onHighlight?.(highlight);
  }

  function applyStep(step) {
    const arr = getArray().slice();

    if (step.type === "compare") {
      highlight.i = step.i;
      highlight.j = step.j;
    } else if (step.type === "swap") {
      highlight.i = step.i;
      highlight.j = step.j;
      [arr[step.i], arr[step.j]] = [arr[step.j], arr[step.i]];
      setArray(arr);
    } else if (step.type === "set") {
      highlight.i = step.i;
      highlight.j = null;
      arr[step.i] = step.value;
      setArray(arr);
    } else if (step.type === "markPivot") {
      highlight.pivot = step.i;
    } else if (step.type === "markSortedFrom") {
      highlight.sortedFrom = step.i;
    }

    onHighlight?.({ ...highlight });
  }

  async function play({ speedMs }) {
    if (!steps.length) return;
    running = true;

    while (running && idx < steps.length) {
      applyStep(steps[idx]);
      idx++;

      const ms = Number(speedMs);
      if (ms <= 0) {
        await new Promise((r) => requestAnimationFrame(r));
      } else {
        await new Promise((r) => setTimeout(r, ms));
      }
    }

    running = false;
    onHighlight?.({ ...highlight, i: null, j: null, pivot: null });
  }

  function pause() {
    running = false;
  }

  function stepOnce() {
    if (idx < steps.length) {
      applyStep(steps[idx]);
      idx++;
    }
  }

  function reset() {
    pause();
    idx = 0;
    highlight = { i: null, j: null, pivot: null, sortedFrom: null };
    onHighlight?.(highlight);
  }

  function getProgress() {
    return { idx, total: steps.length, running };
  }

  return { setSteps, play, pause, stepOnce, reset, getProgress };
}
