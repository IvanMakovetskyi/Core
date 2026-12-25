/* 1, GSAP. Plates. Every surface is a slab with weight. A new page is laid down slab by slab, nearest to the light first; the old one sinks into the table.
   Timelines hold the order, CustomEase the way a slab settles, Flip carries a dropped card. */
(window.MOTION ||= []).push((() => {
  gsap.registerPlugin(Flip, CustomEase); gsap.config({ nullTargetWarn: false });
  CustomEase.create("lay", "M0,0 C0.13,0.62 0.2,0.9 0.42,0.985 0.56,1.028 0.68,1.006 1,1"); CustomEase.create("sink", "M0,0 C0.5,0 0.75,0.35 1,1");
  const S = { page: { d: 0.78, st: 0.055, y: -64, s: 1.07 }, first: { d: 1.05, st: 0.085, y: -96, s: 1.1 }, tab: { d: 0.6, st: 0.04 }, view: { d: 0.46, st: 0.028 } };
  return {
    n: "Plates", lib: "GSAP",
    boot(h) { MB.watch(h); gsap.from($$(".bar .ar", h), { y: -40, opacity: 0, duration: 0.7, stagger: 0.05, ease: "lay", clearProps: "transform,opacity" }); gsap.from($$(".bar .aa > *", h), { y: -40, opacity: 0, duration: 0.7, delay: 0.25, stagger: 0.05, ease: "lay", clearProps: "transform,opacity" }); },
    go({ neu, old, kind, dir, done }) {
      const k = S[kind], N = MB.parts(neu).map((p) => p.e), Q = old ? MB.parts(old).map((p) => p.e) : [], back = MB.keep([...N, ...Q, neu, old]);
      const fin = () => { back(); done(); }, tl = gsap.timeline({ onComplete: fin });
      neu.style.zIndex = 2;
      /* grain that belongs to the whole old view goes with its slabs */
      if (old) tl.to(old, { opacity: 0, duration: 0.2, ease: "none" }, 0.06);
      if (kind === "tab") {
        /* slabs slide in their tracks: up and down in turn, the row closes behind them */
        Q.forEach((e, i) => tl.to(e, { x: -dir * (40 + i * 14), opacity: 0, duration: 0.17, ease: "power2.in" }, i * 0.006));
        N.forEach((e, i) => tl.from(e, { x: dir * (150 + i * 26), duration: k.d, ease: "lay" }, 0.15 + i * k.st).from(e, { opacity: 0, duration: 0.16, ease: "none" }, 0.17 + i * k.st));
      } else if (kind === "view") {
        Q.forEach((e, i) => tl.to(e, { y: 16, scale: 0.965, opacity: 0, duration: 0.15, ease: "sink" }, i * 0.006));
        N.forEach((e, i) => tl.from(e, { y: -22, scale: 1.03, opacity: 0, duration: k.d, ease: "lay" }, 0.15 + i * k.st));
      } else {
        Q.forEach((e, i) => tl.to(e, { y: 34, scale: 0.9, opacity: 0, duration: 0.2, ease: "sink" }, i * 0.012));
        N.forEach((e, i) => { const t = (old ? 0.2 : 0.1) + i * k.st; tl.from(e, { y: k.y, scale: k.s, duration: k.d, ease: "lay" }, t).from(e, { opacity: 0, duration: 0.22, ease: "none" }, t); });
      }
      if (!N.length && !Q.length) tl.to({}, { duration: 0.01 });
      return () => { tl.kill(); back(); };
    },
    part(el, { dir }) { gsap.fromTo(el.children.length > 1 ? el.children : el, { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: "lay", clearProps: "transform,opacity", overwrite: true }); },
    tabs(l) { gsap.from(l, { y: -16, opacity: 0, duration: 0.42, stagger: 0.035, ease: "lay", clearProps: "transform,opacity" }); },
    open(el, kind) {
      const b = MB.body(el, kind);
      if (kind === "dialog") gsap.from(el, { opacity: 0, duration: 0.2, clearProps: "opacity" });
      if (kind === "sheet") return void gsap.from(b, { x: b.offsetWidth + 40, duration: 0.62, ease: "lay", clearProps: "transform" });
      if (kind === "bulk") return void gsap.from(b, { y: 90, duration: 0.5, ease: "lay", clearProps: "transform" });
      /* menus fold down from their upper edge */
      gsap.from(b, { transformPerspective: 900, transformOrigin: "50% 0", rotationX: kind === "dialog" ? 0 : -62, y: kind === "dialog" ? -70 : -6, scale: kind === "dialog" ? 1.06 : 1, opacity: 0, duration: 0.46, ease: "lay", clearProps: "transform,transformOrigin,opacity" });
    },
    out(el, kind, end) { const b = MB.body(el, kind); if (kind === "sheet") return void gsap.to(b, { x: b.offsetWidth + 40, duration: 0.26, ease: "sink", onComplete: end }); gsap.to(el, { opacity: 0, duration: 0.18, onComplete: end }); gsap.to(b, { y: 16, scale: 0.96, duration: 0.18, ease: "sink" }); },
    land(gh, c, end) { c.style.visibility = "hidden"; const fin = () => { c.style.visibility = ""; end(); }; if (!c.isConnected || !c.getBoundingClientRect().width) return fin(); Flip.fit(gh, c, { duration: 0.36, ease: "lay", scale: true, onComplete: fin }); },
    move(el, was) { const r = el.getBoundingClientRect(); gsap.killTweensOf(el); gsap.fromTo(el, { x: was.left - r.left, y: was.top - r.top }, { x: 0, y: 0, duration: 0.62, ease: "lay", clearProps: "transform" }); },
    still(el) { gsap.killTweensOf(el); gsap.set(el, { clearProps: "transform" }); },
    morph(el, was, open) { MB.morph(el, was, open, (set, end) => { const v = { p: 0 }, t = gsap.to(v, { p: 1, duration: open ? 0.55 : 0.4, ease: "lay", onUpdate: () => set(v.p), onComplete: end }); return () => t.kill(); }); },
  };
  function $$(s, h) { return O.$$(s, h); }
})());
