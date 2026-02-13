import { S } from "../engine/steps.js";

export function selectionSteps(input) {
  const a = input.slice();
  const out = [];

  for (let i = 0; i < a.length; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      out.push(S.compare(min, j));
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      out.push(S.swap(i, min));
    }
  }
  out.push(S.markSortedFrom(0));
  return out;
}
