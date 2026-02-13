// Step shapes:
// { type: "compare", i, j }
// { type: "swap", i, j }
// { type: "set", i, value }          (merge sort style overwrite)
// { type: "markPivot", i }
// { type: "markSortedFrom", i }      (optional)

// helpers
export const S = {
  compare: (i, j) => ({ type: "compare", i, j }),
  swap: (i, j) => ({ type: "swap", i, j }),
  set: (i, value) => ({ type: "set", i, value }),
  markPivot: (i) => ({ type: "markPivot", i }),
  markSortedFrom: (i) => ({ type: "markSortedFrom", i }),
};
