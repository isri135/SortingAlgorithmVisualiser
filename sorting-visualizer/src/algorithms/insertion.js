import { S } from "../engine/steps.js";

export function insertionSteps(input) {
  const a = input.slice();
  const out = [];

  for (let i = 1; i < a.length; i++) {
    let j = i;
    while (j > 0) {
      out.push(S.compare(j - 1, j));
      if (a[j - 1] <= a[j]) break;
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
      out.push(S.swap(j - 1, j));
      j--;
    }
  }
  out.push(S.markSortedFrom(0));
  return out;
}
