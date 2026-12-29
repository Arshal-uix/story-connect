/* Runs on every page: header, menu, reveal on scroll, contact form. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const top = $(".top"), burger = $(".burger"), nav = $(".nav");

  const toggle = open => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  burger.addEventListener("click", () => toggle(!nav.classList.contains("open")));
  nav.addEventListener("click", e => e.target.closest("a") && toggle(false));
  addEventListener("keydown", e => {
    if (e.key === "Escape" && nav.classList.contains("open")) { toggle(false); burger.focus(); }
  });

  let queued = false;
  const onScroll = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    top.classList.toggle("stuck", scrollY > 12);
    top.style.setProperty("--sp", max > 0 ? Math.min(1, scrollY / max) : 0);
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
  }), { threshold: .15, rootMargin: "0px 0px -6% 0px" });
  $$(".rv").forEach(el => seen.observe(el));

  /* No server is needed: the form opens the visitor's own email app with the message filled in. */
  const form = $("#contact-form");
  if (form) form.addEventListener("submit", e => {
    e.preventDefault();
    const d = new FormData(form), get = k => String(d.get(k) || "").trim();
    const body = `${get("message")}\n\nName: ${get("name")}\nBusiness: ${get("business")}\nEmail: ${get("email")}`;
    location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent("Story Connect enquiry from " + (get("business") || get("name")))}&body=${encodeURIComponent(body)}`;
    $("#form-status").hidden = false;
  });

  const dash = $("#dashboard"), url = window.STORY_CONNECT && window.STORY_CONNECT.dashboardUrl;
  if (dash && url) { dash.href = url; dash.textContent = "Go to dashboard"; }
})();
