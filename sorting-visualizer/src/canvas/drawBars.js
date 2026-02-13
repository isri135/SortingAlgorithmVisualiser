export function setupCanvas(canvas, cssWidth, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(cssWidth * dpr);
  canvas.height = Math.floor(cssHeight * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function drawBars(ctx, cssW, cssH, arr, highlight = {}) {
  const { i = null, j = null, pivot = null, sortedFrom = null } = highlight;

  ctx.clearRect(0, 0, cssW, cssH);

  const n = arr.length;
  const barW = cssW / n;

  for (let k = 0; k < n; k++) {
    const h = arr[k];
    const x = k * barW;
    const y = cssH - h;

    // colors
    let color = "#222";
    if (sortedFrom !== null && k >= sortedFrom) color = "#2b7a0b"; // green tail
    if (k === pivot) color = "#1f6feb"; // pivot blue
    if (k === i || k === j) color = "#ff7a00"; // active orange

    ctx.fillStyle = color;
    ctx.fillRect(x, y, Math.max(1, barW - 1), h);
  }
}
