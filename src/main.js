import "./styles.css";

import { initHorizontalScene } from "./animations/horizontalScene.js";
import { initAsciiField } from "./background/asciiField.js";
import { portfolioContent } from "./content/portfolioContent.js";
import { initSmoothScroll } from "./scroll/initSmoothScroll.js";

const app = document.querySelector("#app");
const canvas = document.querySelector(".ascii-field");
const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const panelMeta = [
  { id: "hero", counter: "01", label: "Hero" },
  { id: "work", counter: "02", label: "Work" },
  { id: "process", counter: "03", label: "Process" },
  { id: "about", counter: "04", label: "About" },
  { id: "contact", counter: "05", label: "Contact" }
];

document.documentElement.style.setProperty("--panel-count", `${panelMeta.length}`);

app.innerHTML = renderSite(portfolioContent);
enhanceTextReveal(app);

let disposeAscii = () => {};
let disposeScene = () => {};
let disposeSmoothScroll = () => {};
let smoothScrollTo = (target) => {
  const top = typeof target === "number" ? target : 0;
  window.scrollTo({ top, behavior: "auto" });
};

function mountInteractions() {
  disposeAscii();
  disposeScene();
  disposeSmoothScroll();

  const smoothScroll = initSmoothScroll({
    reduceMotion: reduceMotionQuery.matches
  });
  disposeSmoothScroll = smoothScroll.destroy;
  smoothScrollTo = smoothScroll.scrollTo;

  disposeAscii = initAsciiField(canvas, {
    reduceMotion: reduceMotionQuery.matches
  });

  disposeScene = initHorizontalScene(document.querySelector(".site-shell"), {
    reduceMotion: reduceMotionQuery.matches,
    scrollTo: smoothScrollTo
  });
}

mountInteractions();

const onMotionPreferenceChange = () => mountInteractions();

if (typeof reduceMotionQuery.addEventListener === "function") {
  reduceMotionQuery.addEventListener("change", onMotionPreferenceChange);
} else {
  reduceMotionQuery.addListener(onMotionPreferenceChange);
}

window.addEventListener("beforeunload", () => {
  disposeAscii();
  disposeScene();
  disposeSmoothScroll();
});

function enhanceTextReveal(root) {
  const targets = root.querySelectorAll("[data-text-reveal]");

  targets.forEach((element) => {
    const text = element.textContent?.trim();

    if (!text) {
      return;
    }

    const words = text.split(/\s+/);
    element.classList.add("text-reveal");
    element.setAttribute("aria-label", text);
    element.textContent = "";

    words.forEach((word, index) => {
      const wordWrap = document.createElement("span");
      wordWrap.className = "reveal-word";

      const inner = document.createElement("span");
      inner.className = "reveal-word__inner";
      inner.textContent = word;

      wordWrap.appendChild(inner);
      element.appendChild(wordWrap);

      if (index < words.length - 1) {
        element.appendChild(document.createTextNode(" "));
      }
    });
  });
}

function renderSite(content) {
  const [projectOne, projectTwo] = content.projects;

  return `
    <div class="site-shell">
      <header class="site-chrome" aria-label="Site navigation">
        <a class="site-chrome__item brand-mark" href="#hero">
          <span class="brand-mark__initials">MS</span>
          <span class="brand-mark__text">Desert Brutalist Portfolio</span>
        </a>
        <div class="site-chrome__item site-chrome__meta">
          <span>${content.profile.location}</span>
          <a href="mailto:${content.contact.email}">Open for select 2026 projects</a>
        </div>
      </header>

      <aside class="progress-rail" aria-label="Section progress">
        <ol class="progress-rail__list">
          ${panelMeta
            .map(
              (panel) => `
                <li>
                  <a class="progress-rail__link" href="#${panel.id}" data-progress-target="${panel.id}">
                    <span class="progress-rail__counter">${panel.counter}</span>
                    <span class="progress-rail__label" data-label="${panel.label}">${panel.label}</span>
                  </a>
                </li>
              `
            )
            .join("")}
        </ol>
      </aside>

      <main class="portfolio" data-stage>
        <div class="portfolio__track" data-track>
          <section class="panel hero" id="hero" data-panel>
            <span class="panel__index" aria-hidden="true">01</span>
            <div class="panel__content">
              <p class="eyebrow hero__eyebrow panel__animate" data-text-reveal>Portfolio / Selected Presence</p>
              <h1 class="display-title hero__title">
                <span class="hero__title-line panel__animate" data-text-reveal>${content.profile.name}</span>
                <span class="hero__title-line panel__animate" data-text-reveal>builds websites</span>
                <span class="hero__title-line panel__animate" data-text-reveal>with weight.</span>
              </h1>
              <p class="hero__lede panel__animate" data-text-reveal>${content.profile.title}. ${content.profile.intro}</p>
              <div class="hero__meta">
                <div class="hero__meta-item panel__animate">
                  <span class="meta-label">Base</span>
                  <span>${content.profile.location}</span>
                </div>
                <div class="hero__meta-item panel__animate">
                  <span class="meta-label">Focus</span>
                  <span>Editorial motion, launch narratives, premium portfolio builds</span>
                </div>
              </div>
              <div class="hero__cta-group panel__animate">
                ${content.profile.ctas
                  .map(
                    (cta) => `
                      <a class="button button--${cta.kind}" href="${cta.href}">
                        <span>${cta.label}</span>
                      </a>
                    `
                  )
                  .join("")}
              </div>
            </div>

            <div class="panel__visual hero__visual">
              <div class="hero__surface">
                <div class="hero__surface-head panel__animate">
                  <span class="eyebrow">Current DNA</span>
                  <span class="hero__surface-caption">Desert Brutalist / GSAP / ASCII field</span>
                </div>
                <div class="hero__fact-grid">
                  <article class="hero__fact panel__animate">
                    <span class="hero__fact-number">02</span>
                    <span class="hero__fact-copy" data-text-reveal>featured case studies staged like motion posters</span>
                  </article>
                  <article class="hero__fact panel__animate">
                    <span class="hero__fact-number">07</span>
                    <span class="hero__fact-copy" data-text-reveal>full-screen panels moving through one pinned horizontal scene</span>
                  </article>
                  <article class="hero__fact panel__animate">
                    <span class="hero__fact-number">01</span>
                    <span class="hero__fact-copy" data-text-reveal>live ASCII background reacting to cursor energy in real time</span>
                  </article>
                </div>
              </div>
            </div>
          </section>

          ${renderWorkPanel([projectOne, projectTwo])}

          <section class="panel process" id="process" data-panel>
            <span class="panel__index" aria-hidden="true">03</span>
            <div class="panel__content">
              <p class="eyebrow panel__animate">Process / How I work</p>
              <h2 class="section-title panel__animate" data-text-reveal>Design pressure, structure, and rhythm.</h2>
              <p class="section-copy panel__animate" data-text-reveal>
                I work in-browser early, align motion and typography from the start, and make sure the site still feels sharp when the animation steps back.
              </p>
            </div>
            <div class="panel__visual">
              <div class="process-grid">
                ${content.processSteps
                  .map(
                    (step, index) => `
                      <article class="process-card">
                        <span class="process-card__number">0${index + 1}</span>
                        <h3 class="panel__animate" data-text-reveal>${step.title}</h3>
                        <p class="panel__animate" data-text-reveal>${step.description}</p>
                      </article>
                    `
                  )
                  .join("")}
              </div>
            </div>
          </section>

          <section class="panel about" id="about" data-panel>
            <span class="panel__index" aria-hidden="true">04</span>
            <div class="panel__content">
              <p class="eyebrow panel__animate">About / Working style</p>
              <h2 class="section-title panel__animate" data-text-reveal>${content.about.title}</h2>
            </div>
            <div class="panel__visual">
              <div class="about__surface">
                <p class="about__manifesto panel__animate" data-text-reveal>${content.about.manifesto}</p>
                <p class="about__working-style panel__animate" data-text-reveal>${content.about.workingStyle}</p>
                <div class="about__quote panel__animate">
                  <span class="about__quote-mark" aria-hidden="true">"</span>
                  <p>Every scroll beat should earn its place. Every surface should feel authored.</p>
                </div>
              </div>
            </div>
          </section>

          <section class="panel contact" id="contact" data-panel>
            <span class="panel__index" aria-hidden="true">05</span>
            <div class="panel__content">
              <p class="eyebrow panel__animate">Contact / Next move</p>
              <h2 class="section-title panel__animate" data-text-reveal>${content.contact.title}</h2>
              <p class="section-copy panel__animate" data-text-reveal>${content.contact.text}</p>
              <div class="hero__cta-group panel__animate">
                <a class="button button--primary" href="mailto:${content.contact.email}">
                  <span>${content.contact.email}</span>
                </a>
              </div>
            </div>
            <div class="panel__visual">
              <div class="contact-card">
                <span class="eyebrow panel__animate">Say hello</span>
                <div class="contact-links">
                  ${content.contact.socialLinks
                    .map(
                      (link) => `
                        <a class="contact-link panel__animate" href="${link.href}" target="_blank" rel="noreferrer">
                          <span>${link.label}</span>
                          <span class="contact-link__arrow" aria-hidden="true">↗</span>
                        </a>
                      `
                    )
                    .join("")}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  `;
}

function renderWorkPanel(projects) {
  return `
    <section class="panel work-panel" id="work" data-panel>
      <span class="panel__index" aria-hidden="true">02</span>
      <div class="panel__content">
        <p class="eyebrow panel__animate" data-text-reveal>Work / Selected projects</p>
        <h2 class="section-title panel__animate" data-text-reveal>Two launch stories, one motion language.</h2>
        <p class="section-copy panel__animate" data-text-reveal>
          I build work that can carry product credibility and visual pressure at the same time. These two projects show how I translate that into real launch surfaces.
        </p>
      </div>

      <div class="panel__visual">
        <div class="work-grid">
          ${projects
            .map(
              (project, index) => `
                <article class="project__frame" style="--accent:${project.accentColor}">
                  <div class="project__glow" aria-hidden="true"></div>
                  <div class="project__chrome" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <div class="project__grid" aria-hidden="true"></div>
                  <div class="project__metric panel__animate">
                    <span class="meta-label">Work 0${index + 1}</span>
                    <strong data-text-reveal>${project.title}</strong>
                  </div>
                  <div class="project__caption panel__animate">
                    <span class="eyebrow">Role / Outcome</span>
                    <p data-text-reveal>${project.role}. ${project.outcome}</p>
                  </div>
                  <div class="project__detail project__detail--floating panel__animate">
                    <span class="meta-label">Summary</span>
                    <p data-text-reveal>${project.summary}</p>
                  </div>
                  <ul class="chip-list chip-list--project chip-list--floating">
                    ${project.stack.map((item) => `<li class="panel__animate"><span>${item}</span></li>`).join("")}
                  </ul>
                </article>
              `
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}
