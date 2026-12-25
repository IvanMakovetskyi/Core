/* A canvas that changes size is wiped by the browser. This version draws again in the same frame, so nothing ever blinks while a panel moves. */
(function () {
  const run = X.run;
  let hold = null;
  X.run = (c, fn) => {
    if (hold) hold.fn = fn;
    run(c, fn);
  };
  const cv = X.cv;
  X.cv = (el, draw) => {
    const h = (hold = {}),
      r = cv(el, draw);
    hold = null;
    let first = 1;
    new ResizeObserver(() => {
      if (first) return void (first = 0);
      h.fn && h.fn(performance.now() / 1000, 0);
    }).observe(r.c);
    return r;
  };
})();
