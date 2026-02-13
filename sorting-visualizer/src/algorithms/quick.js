import { S } from "../engine/steps.js";

export function quickSteps(input) {
  const a = input.slice();
  const out = [];

  function partition(lo, hi) {
    const pivotVal = a[hi];
    out.push(S.markPivot(hi));
    let i = lo;

    for (let j = lo; j < hi; j++) {
      out.push(S.compare(j, hi));
      if (a[j] < pivotVal) {
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          out.push(S.swap(i, j));
        }
        i++;
      }
    }
    if (i !== hi) {
      [a[i], a[hi]] = [a[hi], a[i]];
      out.push(S.swap(i, hi));
    }
    return i;
  }

  function qs(lo, hi) {
    if (lo >= hi) return;
    const p = partition(lo, hi);
    qs(lo, p - 1);
    qs(p + 1, hi);
  }

  qs(0, a.length - 1);
  out.push(S.markSortedFrom(0));
  return out;
}
