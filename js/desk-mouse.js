import { clamp, tick } from "./util.js";

// Coordinates in the 1536 × 1024 room. The mouse lives on the open side of
// the laptop. The diagonal bounds leave room for the wallet to swing open.
const home = [1176, 473];
let saved = home;
function constrain(x, y) {
  x = clamp(x, 1074, 1193);
  const back = Math.max(435 + .47 * (x - 1136), 435 - .74 * (x - 1136));
  const near = Math.min(466 + .47 * (x - 1047), 1470 - .82 * x);
  const wallet = x <= 1097 ? 497 : x < 1115 ? 497 - (x - 1097) * 2 :
    x < 1150 ? 461 : Math.min(510, 461 + (x - 1150) * 1.42);
  return [x, clamp(y, back, Math.max(back, Math.min(near, wallet)))];
}

export function bindMouse(S, el, toRoom, wake, center) {
  let drag = null, here = saved;
  function place(point) {
    here = point;
    el.style.left = point[0] + "px";
    el.style.top = point[1] + "px";
  }
  function finish(e) {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    el.classList.remove("in-hand");
    saved = here;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  }
  place(here);
  S.on(el,"focus", () => { wake(); if (el.matches(":focus-visible")) center(here[0]); });
  S.on(el,"pointerenter", wake);
  S.on(el,"pointerdown", e => {
    if (e.button || !e.isPrimary || drag) return;
    e.stopPropagation();
    wake();
    const [x, y] = toRoom(e);
    drag = { id:e.pointerId, dx:here[0]-x, dy:here[1]-y };
    el.setPointerCapture(e.pointerId);
    el.classList.add("in-hand");
    tick(.03);
  });
  S.on(el,"pointermove", e => {
    e.stopPropagation();
    if (drag?.id !== e.pointerId) return;
    const [x, y] = toRoom(e);
    place(constrain(x + drag.dx, y + drag.dy));
  });
  for (const type of ["pointerup","pointercancel","lostpointercapture"]) S.on(el, type, finish);
  S.on(el,"click", e => {
    e.stopPropagation();
    if (e.detail === 0) { place(home); saved = here; tick(.03); }
  });
  S.on(el,"keydown", e => {
    const d = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[e.key];
    if (!d) return;
    e.preventDefault();
    const step = e.shiftKey ? 12 : 4;
    place(constrain(here[0] + step*d[0], here[1] + step*d[1]));
    saved = here;
  });
}
