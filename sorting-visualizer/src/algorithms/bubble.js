import { S } from "../engine/steps.js";

export function bubbleSteps(input) {
  const a = input.slice();
  const out = [];

  for (let i = 0; i < a.length - 1; i++) {
    for (let j = 0; j < a.length - 1 - i; j++) {
      out.push(S.compare(j, j + 1));
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        out.push(S.swap(j, j + 1));
      }
    }
    out.push(S.markSortedFrom(a.length - 1 - i));
  }
  out.push(S.markSortedFrom(0));
  return out;
}
