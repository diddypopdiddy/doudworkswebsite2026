import { esc } from "../util.js";
import { SITE, ABOUT } from "../data.js";
import { openFinder } from "../finder.js";

const examples = [
  '<a href="/aipermitgame/">Try AI Road Test <span aria-hidden="true">↗</span></a>',
  '<a href="/frameworkpathway/">Explore my AI framework <span aria-hidden="true">↗</span></a>',
  '<button type="button" aria-haspopup="dialog" data-builds>Explore custom builds <span aria-hidden="true">↗</span></button>',
];

export default {
  mount(root) {
    root.innerHTML = `
      <div class="desk-surface is-leather"></div>
      <div class="work-desk">
        <article class="project-pad">
          <header>
            <h1>Work with me</h1>
            <p>I’m Vince Doud, a video production teacher and former instructional technology coach. I run workshops and build tools for schools and small businesses.</p>
          </header>
          <ol>${ABOUT.services.map(({title,description},i) => `
            <li>
              <span aria-hidden="true" class="work-number">${i+1}</span>
              <h2>${esc(title)}</h2>
              <div><p>${esc(description)}</p>${examples[i]}</div>
            </li>`).join("")}</ol>
          <footer>
            <div><h2>Have something in mind?</h2><p>Tell me who it’s for and what you’d like to try.</p></div>
            <a class="work-email" href="/contact/?topic=work">Get in touch <span aria-hidden="true">↗</span></a>
            <span class="work-address">${esc(SITE.email)}</span>
          </footer>
        </article>
      </div>`;
    root.querySelector("[data-builds]").onclick = () => openFinder("builds");
    return { unmount() {} };
  },
};
