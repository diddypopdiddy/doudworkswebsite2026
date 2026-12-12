import { esc, replaceDetailAddress } from "../util.js";
import { SPACES, ORDER, SITE } from "../data.js";
import { openFinder, openBoard } from "../finder.js";

const ART = {
  art: "assets/explore/art-table.webp",
  music: "assets/explore/drums.webp",
  video: "assets/objects/tv-dvd-front.webp",
  teaching: "assets/room/bookshelf-2x.webp",
  ai: "assets/room/laptop-open-2x.webp",
  tickets: "assets/objects/ticket-binder-closed.webp",
  about: "assets/objects/wallet-closed.webp",
  skateboards: "assets/explore/skateboards.webp",
  contact: "assets/objects/payphone-front-off-hook.webp",
};

export default {
  mount(root, { route }) {
    root.classList.add("is-scroll");
    root.innerHTML = `
      <div class="backdrop"></div>
      <section class="explore">
        <header class="explore-head">
          <h1>${esc(SITE.name)}</h1>
          <p class="explore-sub">I teach video production in South Jersey. Down here I make music, paint and build tools for my classroom.</p>
        </header>
        <nav class="explore-paths" aria-label="Shortcuts">
          <button data-educators aria-haspopup="dialog">For educators <span aria-hidden="true">↗</span></button>
          <button data-builds aria-haspopup="dialog">Things I’ve built <span aria-hidden="true">↗</span></button>
          <a href="/work-with-me">Work with me <span aria-hidden="true">→</span></a>
        </nav>
        <div class="explore-heading">
          <h2>In the basement</h2>
          <button data-board aria-haspopup="dialog">What’s new <span aria-hidden="true">↗</span></button>
        </div>
        <ol class="explore-grid">
          ${ORDER.map((k, i) => `
            <li>
              <a class="explore-card" href="/${k}" data-k="${k}" style="--i:${i}">
                <span class="explore-art"><img src="${ART[k]}" alt="" loading="lazy"></span>
                <span class="explore-text">
                  <strong>${esc(SPACES[k].label)}</strong>
                  <span>${esc(SPACES[k].blurb)}</span>
                </span>
                <span class="explore-go" aria-hidden="true">→</span>
              </a>
            </li>`).join("")}
        </ol>
        <footer class="explore-foot">
          <a href="${SITE.youtube}" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
          <a href="${SITE.bandcamp}" target="_blank" rel="noopener noreferrer">Bandcamp ↗</a>
          <a href="mailto:${SITE.email}">${esc(SITE.email)}</a>
          <a href="privacy.html">Privacy</a>
        </footer>
      </section>`;
    root.querySelector("[data-educators]").onclick = () => openFinder("teaching");
    root.querySelector("[data-builds]").onclick = () => openFinder("builds");
    root.querySelector("[data-board]").onclick = openBoard;
    const find = () => {
      const dialog = openFinder();
      const address = "/explore/projects";
      replaceDetailAddress(address);
      document.title = "Find a project – Vince Doud";
      dialog.addEventListener("close", () => {
        if (location.pathname !== address) return;
        replaceDetailAddress("/explore");
        document.title = "Explore – Vince Doud";
      }, { once: true });
    };
    if (route.param === "projects") find();
    return { find, unmount() {} };
  },
};
