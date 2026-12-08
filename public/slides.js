// Home page picture rotation: swipe or tap a dot; advances by itself unless the
// visitor is touching it, has the tab hidden, or asked the system for less motion.
for (const root of document.querySelectorAll("[data-slides]")) {
  const track = root.querySelector(".rf-track");
  const dots = [...root.querySelectorAll(".rf-dots button")];
  const index = () => Math.round(track.scrollLeft / track.clientWidth);
  const mark = () => dots.forEach((d, i) => d.setAttribute("aria-current", String(i === index())));
  const go = (i) => track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
  dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
  track.addEventListener("scroll", mark, { passive: true });
  mark();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) continue;
  let held = false;
  for (const e of ["pointerenter", "pointerdown", "focusin"]) root.addEventListener(e, () => (held = true));
  for (const e of ["pointerleave", "pointercancel", "focusout"]) root.addEventListener(e, () => (held = false));
  // pointerleave does not fire for a finger that scrolled, so release after the touch too
  root.addEventListener("touchend", () => setTimeout(() => (held = false), 4000), { passive: true });
  setInterval(() => !held && !document.hidden && go((index() + 1) % dots.length), 4500);
}
