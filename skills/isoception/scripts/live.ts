/**
 * What makes the preview page's live figure react, since that page has no React. A component gets the same
 * behaviour from templates/live-figure.ts: change one and change the other. figure.ts copies this function
 * into the page, so it must stand alone.
 */
export function live(root: Element) {
  const svg = root.querySelector("svg");
  if (!svg) return () => {};
  const stop = new AbortController(), on = { signal: stop.signal }, opens = svg.hasAttribute("data-opens");
  const names = [...svg.querySelectorAll("[data-tip]")].map((el) => el.getAttribute("data-tip") ?? "");
  let shown = "", touch = false;
  const point = (name = "") => {
    shown = name;
    for (const el of svg.querySelectorAll("[data-part],[data-tip]")) el.toggleAttribute("data-on", name !== "" && (el.getAttribute("data-part") ?? el.getAttribute("data-tip")) === name);
  };
  const open = (yes = true) => {
    if (!yes) point();
    if (!opens) return;
    svg.toggleAttribute("data-open", yes);
    svg.setAttribute("aria-expanded", String(yes));
  };
  const release = () => svg.querySelectorAll("[data-down]").forEach((el) => el.removeAttribute("data-down"));
  svg.setAttribute("tabindex", "0");
  if (opens) { svg.setAttribute("role", "button"); svg.setAttribute("aria-expanded", "false"); }

  svg.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch") return;
    const part = e.target instanceof Element ? e.target.closest("[data-part]") : null;
    if (part) open();
    point(part?.getAttribute("data-part") ?? "");
  }, on);
  svg.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") open(false); }, on);
  svg.addEventListener("pointerdown", (e) => {
    touch = e.pointerType === "touch";
    if (e.target instanceof Element) e.target.closest("[data-press]")?.setAttribute("data-down", "");
  }, on);
  for (const type of ["pointerup", "pointercancel"]) window.addEventListener(type, release, on);
  // a tap opens it, a tap on a part names it, and a second tap or one beside it closes it
  svg.addEventListener("click", (e) => {
    if (!touch) return;
    const name = (e.target instanceof Element ? e.target.closest("[data-part]")?.getAttribute("data-part") : "") ?? "";
    if (opens && name && !svg.hasAttribute("data-open")) open();
    else if (name && name !== shown) point(name);
    else open(false);
  }, on);
  svg.addEventListener("keydown", (e) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (e.key === "Escape") open(false);
    else if (opens && (e.key === "Enter" || e.key === " ")) open(!svg.hasAttribute("data-open"));
    else if (step && names.length) { open(); point(names[(names.indexOf(shown) + step + names.length + (shown || step > 0 ? 0 : 1)) % names.length]); }
    else return;
    e.preventDefault();
  }, on);
  svg.addEventListener("blur", () => open(false), on);
  return () => stop.abort();
}
