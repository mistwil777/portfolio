// Apparitions des textes : entrée nette, sortie douce, calées sur chaque carte.
(function () {
  const tl = gsap.timeline({ paused: true });
  document.querySelectorAll(".carte").forEach((c) => {
    const s = parseFloat(c.dataset.start), d = parseFloat(c.dataset.duration), inner = c.querySelector(".in");
    const lignes = inner.children;
    tl.fromTo(lignes, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", stagger: 0.12 }, s + 0.05);
    if (c.id !== "outro") tl.to(inner, { opacity: 0, y: -20, duration: 0.4, ease: "power2.in" }, s + d - 0.45);
  });
  const o = parseFloat(document.getElementById("outro").dataset.start);
  tl.fromTo("#outro-voile", { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out" }, o);
  tl.fromTo("#outro-bande", { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: "power3.out" }, o + 1.2);
  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
})();
