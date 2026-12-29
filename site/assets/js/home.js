/* Landing page motion: scroll story, use-case player, word highlight, closing link. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const clamp = n => Math.max(0, Math.min(1, n));

  /* How it works: the step nearest the reading line drives the stage */
  const steps = $$(".step"), scenes = $$(".sc"), linkScene = $(".sc1"), closing = $(".final"), say = $(".say");
  const show = i => {
    if (steps[i].classList.contains("on")) return;
    steps.forEach((s, n) => s.classList.toggle("on", n === i));
    scenes.forEach((s, n) => s.classList.toggle("on", n === i));
  };

  if (still) $$(".say").forEach(el => el.classList.remove("say"));
  else say.innerHTML = say.textContent.trim().split(/\s+/).map(w => `<span>${w.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`).join(" ");
  const words = still ? [] : $$("span", say);

  let queued = false;
  const frame = () => {
    queued = false;
    const h = innerHeight, line = h * (innerWidth <= 860 ? .78 : .55);
    let now = 0;
    steps.forEach((s, i) => { if (s.getBoundingClientRect().top < line) now = i; });
    show(now);
    if (still) return;
    const a = steps[0].getBoundingClientRect();
    linkScene.style.setProperty("--p", clamp((h * .95 - a.top) / (h * (innerWidth <= 860 ? .3 : .75))).toFixed(3));
    const c = $(".mark", closing).getBoundingClientRect();
    closing.style.setProperty("--p", clamp((h - c.top) / (h * .55)).toFixed(3));
    const w = say.getBoundingClientRect(), lit = clamp((h * .85 - w.top) / (h * .4 + w.height * .6)) * words.length;
    words.forEach((el, i) => el.classList.toggle("lit", i < lit));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  frame();

  /* Use cases: tabs plus a replayable message journey */
  const tabs = $$("[role=tab]"), cases = $$(".case");
  const play = el => { el.classList.remove("play"); void el.offsetWidth; el.classList.add("play"); };
  const pick = (i, focus) => {
    tabs.forEach((t, n) => { t.setAttribute("aria-selected", n === i); t.tabIndex = n === i ? 0 : -1; });
    cases.forEach((c, n) => { c.hidden = n !== i; });
    if (focus) tabs[i].focus();
    play(cases[i]);
  };
  cases.forEach((c, i) => {
    c.hidden = i > 0;
    c.setAttribute("role", "tabpanel");
    c.setAttribute("aria-labelledby", tabs[i].id);
    $(".replay", c).addEventListener("click", () => play(c));
  });
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(i));
    t.addEventListener("keydown", e => {
      const go = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (go) { e.preventDefault(); pick((i + go + tabs.length) % tabs.length, true); }
    });
  });
  const start = new IntersectionObserver(l => {
    if (l.some(e => e.isIntersecting)) { play(cases.find(c => !c.hidden)); start.disconnect(); }
  }, { threshold: .35 });
  start.observe(cases[0].parentElement);
})();
