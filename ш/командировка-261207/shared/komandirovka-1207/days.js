const stops = [...document.querySelectorAll(".stop[data-day]")];
const slides = [...document.querySelectorAll("[data-slide]")];
const points = document.querySelectorAll("[data-point]");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let active = 0;
let animations = [];

function select(index) {
  if (index === active) return;
  const direction = Math.sign(index - active);
  const day = stops[index].dataset.day;

  for (const animation of animations) animation.cancel();
  stops[active].removeAttribute("aria-current");
  stops[index].setAttribute("aria-current", "step");
  active = index;

  const incoming = slides.filter((slide) => slide.dataset.slide === day);
  for (const slide of slides) slide.hidden = slide.dataset.slide !== day;
  for (const point of points) point.classList.toggle("selected-point", point.dataset.point === day);
  if (motion.matches) return;

  animations = incoming.map((element) => element.animate([
    { opacity: 0, transform: "translateX(" + (direction * 3) + "%) scale(1.05)" },
    { opacity: 1, transform: "translateX(0) scale(1)" },
  ], { duration: 360, easing: "ease-out" }));
}

for (const [index, stop] of stops.entries()) {
  stop.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    select(index);
  });
  stop.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowRight" ? 1 : -1) + stops.length) % stops.length;
    select(next);
    stops[next].focus();
  });
}

function followDayLink() {
  const index = stops.findIndex((stop) => stop.hash === location.hash);
  if (index >= 0) select(index);
}
window.addEventListener("hashchange", followDayLink);
followDayLink();

motion.addEventListener("change", ({ matches }) => {
  if (matches) for (const animation of animations) animation.cancel();
});
