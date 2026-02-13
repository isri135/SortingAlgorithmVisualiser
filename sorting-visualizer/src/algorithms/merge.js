import { S } from "../engine/steps.js";

export function mergeSteps(input) {
  const a = input.slice();
  const out = [];

  function merge(lo, mid, hi) {
    const left = a.slice(lo, mid + 1);
    const right = a.slice(mid + 1, hi + 1);

    let i = 0, j = 0, k = lo;

    while (i < left.length && j < right.length) {
      // compare values by comparing indices conceptually (highlight current write position + source)
      out.push(S.compare(k, k));
      if (left[i] <= right[j]) {
        a[k] = left[i];
        out.push(S.set(k, left[i]));
        i++;
      } else {
        a[k] = right[j];
        out.push(S.set(k, right[j]));
        j++;
      }
      k++;
    }

    while (i < left.length) {
      a[k] = left[i];
      out.push(S.set(k, left[i]));
      i++; k++;
    }

    while (j < right.length) {
      a[k] = right[j];
      out.push(S.set(k, right[j]));
      j++; k++;
    }
  }

  function ms(lo, hi) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    ms(lo, mid);
    ms(mid + 1, hi);
    merge(lo, mid, hi);
  }

  ms(0, a.length - 1);
  out.push(S.markSortedFrom(0));
  return out;
}
