import { $, wait, reducedMotion, announce, navigate } from "./util.js";
import { SPACES } from "./data.js";
import { startAnalytics } from "./analytics.js";

/* Router with real paths: / (basement), /explore, /art, /music, /video, /teaching, /ai, /about, /work-with-me, /skateboards, /tickets, /contact
   (some take a second part, like /ai/sk8maps). Each path also has its own folder with an index.html
   (written by tools/build_pages.py) so links work on any static host and show the right preview. */
const PAGES = {
  home: () => import("./room.js"),
  explore: () => import("./pages/explore.js"),
  art: () => import("./pages/gallery.js"),
  music: () => import("./pages/music.js"),
  video: () => import("./pages/video.js"),
  teaching: () => import("./pages/teaching.js"),
  ai: () => import("./pages/laptop.js"),
  about: () => import("./pages/about.js"),
  "work-with-me": () => import("./pages/work.js"),
  skateboards: () => import("./pages/skateboards.js"),
  tickets: () => import("./pages/tickets.js"),
  contact: () => import("./pages/contact.js"),
};

const app = $("#app");
const curtain = $("[data-curtain]");
const topbar = $("[data-topbar]");
const backLink = $("[data-back]");
const titleEl = $("[data-title]");
const exploreLink = $("[data-explore]");

let current = null; // { name, instance, root }
let busy = Promise.resolve();
let lastRoute = null;

// Old links used #/music. Move them to /music before anything renders.
if (location.hash.startsWith("#/")) history.replaceState(null, "", "/" + location.hash.slice(2).replace(/^\/+/, ""));

export function parse(pathname = location.pathname) {
  const [path, ...rest] = pathname.replace(/^\/+|\/+$/g, "").split("/");
  let name = path || "home";
  if (!Object.hasOwn(PAGES, name)) name = "home";
  let param = rest.join("/");
  try { param = decodeURIComponent(param); } catch { param = ""; }
  const topic = name === "contact" ? new URLSearchParams(location.search).get("topic") : null;
  return { name, param, topic };
}

export function go(name, param = "") {
  navigate(name === "home" ? "/" : `/${name}${param ? "/" + encodeURIComponent(param) : ""}`);
}

function setChrome(name) {
  const isHome = name === "home";
  topbar.dataset.mode = isHome ? "home" : name;
  backLink.hidden = isHome;
  const label = name === "explore" ? "Explore" : name === "work-with-me" ? "Work with me" : SPACES[name]?.label || "";
  titleEl.textContent = isHome ? "" : label;
  exploreLink.textContent = name === "explore" ? "Find a project" : "Explore";
  exploreLink.setAttribute("href", name === "explore" ? "/explore/projects" : "/explore");
  if (name === "explore") exploreLink.setAttribute("aria-haspopup", "dialog");
  else exploreLink.removeAttribute("aria-haspopup");

  document.title = isHome ? "Vince Doud – Teacher + Creator" : `${label} – Vince Doud`;
  document.body.classList.toggle("is-scroll", false);
}

async function render() {
  const route = parse();
  busy = busy.then(() => swap(route)).catch((error) => {
    console.error(error);
    current?.instance?.unmount?.();
    current = null;
    curtain.classList.remove("is-down");
    app.innerHTML = `<section class="page load-failed"><h1>That room didn’t open.</h1>
      <p>Check your connection and try again.</p><button type="button" class="btn">Try again</button>
      <a href="/explore">Explore the basement</a></section>`;
    $("button", app).onclick = () => location.reload();
    app.focus();
  });
  return busy;
}

async function swap(route) {
  const from = current?.name || null;
  if (current && current.name === route.name && current.topic === route.topic) {
    current.instance?.update?.(route);
    return;
  }
  const loader = PAGES[route.name]();
  const visit = from && from !== "home" && from !== "contact" && route.topic && !reducedMotion();
  const basement = visit ? PAGES.home().catch(() => null) : null;
  let shot;
  if (visit) {
    const art = new Image();
    art.src = "assets/objects/payphone-front-off-hook.webp";
  }

  if (current) {
    // Let the outgoing page animate (the room zooms toward what you clicked).
    const leaving = current.instance?.leave?.(route) || Promise.resolve();
    curtain.classList.add("is-down");
    await Promise.all([leaving, wait(reducedMotion() ? 0 : 320)]);
    try { current.instance?.unmount?.(); } catch (e) { console.error(e); }
    current.root.remove();
    current = null;
  }

  const [mod, studio] = await Promise.all([loader, basement]);
  // Cross the real room on our way to the phone, without adding a stop to browser history.
  if (studio && mod.isInvitation(route.topic) && parse().topic === route.topic) {
    shot = document.createElement("div");
    shot.className = "page phone-approach";
    shot.inert = true;
    app.replaceChildren(shot);
    setChrome("contact");
    let room;
    try {
      room = await studio.default.mount(shot, {from: "contact", transit: true});
      curtain.classList.remove("is-down");
      await room.approachPhone();
    } catch (error) {
      console.warn("Skipped the room transition", error);
    } finally {
      room?.unmount();
    }
  }
  const root = document.createElement("div");
  root.className = `page page-${route.name}`;
  if (shot) {
    app.append(root);
    // Hold the last room frame behind the close-up while it fades in.
    setTimeout(() => shot.remove(), 600);
  } else app.replaceChildren(root);
  setChrome(route.name);
  const instance = await mod.default.mount(root, { route, from, go, lastRoute });
  current = { name: route.name, topic: route.topic, instance, root };
  lastRoute = route;
  requestAnimationFrame(() => curtain.classList.remove("is-down"));
  announce(route.name === "home" ? "The basement" : `${titleEl.textContent || "Page"} opened`);
  if ((from || route.name !== "home") && !document.querySelector("dialog[open]") && !root.contains(document.activeElement)) app.focus({ preventScroll: true });
}

addEventListener("popstate", render);
addEventListener("routechange", render);
// Studio rooms route in place. Standalone pages load their own HTML.
addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest("a[href^='/']");
  if (!a || a.target || a.hasAttribute("download")) return;
  if (a === exploreLink && current?.name === "explore") {
    e.preventDefault();
    current.instance.find();
    return;
  }
  const url = new URL(a.href);
  if (url.origin !== location.origin) return;
  const section = url.pathname.split("/")[1];
  if (section && !Object.hasOwn(PAGES, section)) return;
  e.preventDefault();
  navigate(url.pathname + url.search);
});
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
  if (!current || current.name === "home") return;
  if (current.instance?.onEscape?.(e)) return;
  go("home");
});

startAnalytics();
render();
