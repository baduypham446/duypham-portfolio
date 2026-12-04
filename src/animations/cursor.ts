// Approved Minimal Dot from Cursor Options: 16px SVG viewport, 16/36 filled diameter.
const ACTIVE = "portfolio-dot-active";
const ACTION = 'a[href],button:not([disabled]),[role="button"],[data-home-action],.motion-project-card';
const NATIVE = 'input,textarea,select,[contenteditable]:not([contenteditable="false"]),[data-native-cursor]';

export function setupCursor(root: HTMLElement): () => void {
  const media = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const html = document.documentElement;
  const marker = document.createElement("div");
  marker.className = "portfolio-dot";
  marker.setAttribute("aria-hidden", "true");
  const shape = document.createElement("span");
  marker.append(shape);
  // Mount outside transformed/sticky design frames, with no layout or hit-test footprint.
  document.body.append(marker);
  let x = 0, y = 0, inside = false;
  function deactivate() {
    html.classList.remove(ACTIVE);
    marker.classList.remove("is-action", "is-pressed");
  }
  function clear() {
    inside = false;
    deactivate();
  }
  function update(target?: Element | null) {
    if (!media.matches || !inside || document.hidden || root.classList.contains("is-opening")
      || x < 0 || y < 0 || x >= html.clientWidth || y >= html.clientHeight) {
      deactivate();
      return;
    }
    const hit = target === undefined ? document.elementFromPoint(x, y) : target;
    if (!hit || !root.contains(hit) || hit.closest(NATIVE)) {
      deactivate();
      return;
    }
    marker.style.transform = `translate3d(${x - 8.8}px, ${y - 8.8}px, 0)`;
    marker.classList.toggle("is-action", !!hit.closest(ACTION));
    html.classList.add(ACTIVE);
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse") { clear(); return; }
    x = event.clientX;
    y = event.clientY;
    inside = true;
    update(event.target instanceof Element ? event.target : undefined);
  }
  function down(event: PointerEvent) {
    if (event.pointerType === "mouse" && event.button === 0 && html.classList.contains(ACTIVE)) marker.classList.add("is-pressed");
  }
  function up() { marker.classList.remove("is-pressed"); }
  const refresh = () => update();
  const observer = new MutationObserver(refresh);
  observer.observe(root, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", down, { passive: true });
  window.addEventListener("pointerup", up, { passive: true });
  window.addEventListener("pointercancel", clear);
  window.addEventListener("blur", clear);
  window.addEventListener("scroll", refresh, { passive: true, capture: true });
  window.addEventListener("resize", refresh, { passive: true });
  html.addEventListener("pointerleave", clear);
  document.addEventListener("visibilitychange", clear);
  media.addEventListener("change", clear);
  return () => {
    observer.disconnect();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", down);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", clear);
    window.removeEventListener("blur", clear);
    window.removeEventListener("scroll", refresh, true);
    window.removeEventListener("resize", refresh);
    html.removeEventListener("pointerleave", clear);
    document.removeEventListener("visibilitychange", clear);
    media.removeEventListener("change", clear);
    clear();
    marker.remove();
  };
}
