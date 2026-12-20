// Markup for the showreel version. All words come from content.js, unchanged.
import * as C from '../content.js';
import { resumeHTML } from '../resume.js';

export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const LOGO = `<svg class="logo-a" viewBox="-6 -6 112 128" aria-hidden="true"><path d="M50 4 L94 112 L50 84 L6 112 Z" fill="#e0218a" stroke="#ece8e3" stroke-width="5" stroke-linejoin="round"/><path d="M50 42 L60.5 61 L39.5 61 Z" fill="#fff"/></svg>`;

const ARROW = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

const P = C.profile;
const byId = Object.fromEntries(C.ventures.map((v) => [v.id, v]));
const shot = { 'portfolio-verse': ['/img/pv-home.jpg', 'Portfolio-Verse home page', 1200, 990], 'my-library-app': ['/img/mla-card.jpg', 'My Library App business card', 1000, 798], 'ipl-auction': ['/img/ipl-home.jpg', 'IPL Auction Showdown home screen', 900, 949] };

const stat = (s) => `<div class="st"><b>${s.text ?? `<span data-count="${s.n}">${s.n}</span>${s.suffix ?? ''}`}</b><span>${esc(s.label)}</span></div>`;

const work = C.caseStudies.map((cs, i) => `
  <section class="ch work" id="${cs.id}" data-station="work${i}" aria-labelledby="${cs.id}-h">
    <div class="col">
      <p class="kicker">Case study ${i + 1} of ${C.caseStudies.length}</p>
      <h2 id="${cs.id}-h" class="h-xl">${esc(cs.title)}</h2>
      <p class="role">${esc(cs.role)}</p>
      <div class="stats">${cs.stats.map(stat).join('')}</div>
      <ol class="steps">
        ${cs.steps.map((s) => `<li><span class="tab">${esc(s.tab)}</span><h3>${esc(s.h)}</h3><p>${s.p.replace(/\s*<b>Try[^<]*<\/b>[^<]*$/, '')}</p></li>`).join('')}
      </ol>
      <dl class="facts">${cs.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <blockquote class="learned"><p>${esc(cs.learned)}</p><cite>What I learned</cite></blockquote>
      <a class="btn" href="${esc(cs.link.url)}" target="_blank" rel="noopener">${esc(cs.link.label)}${ARROW}</a>
      <img class="fb" src="${shot[cs.id][0]}" alt="${shot[cs.id][1]}" width="${shot[cs.id][2]}" height="${shot[cs.id][3]}" loading="lazy">
    </div>
  </section>`).join('');

const journal = `
  <section class="ch journal" id="journal" data-station="journal" aria-labelledby="journal-h">
    <div class="col">
      <h2 id="journal-h" class="h-xl">Builder’s journal</h2>
      <ol class="jl">
        ${C.journal.map((j, i) => `
          <li data-j="${i}">
            <h3>${esc(j.title)}</h3>
            <p class="when">${esc(j.when)}</p>
            ${j.stat ? `<p class="jstat"><b>${j.stat.n}${j.stat.suffix ?? ''}</b> ${esc(j.stat.label)}</p>` : ''}
            <p>${esc(j.text)}</p>
          </li>`).join('')}
      </ol>
    </div>
  </section>`;

const about = `
  <section class="ch about" id="about" data-station="about" aria-labelledby="about-h">
    <div class="col">
      <h2 id="about-h" class="h-l">${esc(C.about.title)}</h2>
      ${C.about.paragraphs.map((p) => `<p class="body">${esc(p)}</p>`).join('')}
      <img class="fb fb-photo" src="${C.about.photo}" alt="${esc(C.about.photoAlt)}" width="920" height="1060" loading="lazy">
      <h3 class="h-s">Education</h3>
      <ul class="edu">
        ${C.education.map((e) => `<li><b>${esc(e.school)}</b><span>${esc(e.detail)}</span><time>${esc(e.years)}</time></li>`).join('')}
      </ul>
      <h3 class="h-s">Toolkit</h3>
      <div class="kit">
        ${C.toolkit.map((g) => `<div><h4>${esc(g.group)}</h4><ul>${g.items.map(([k, v]) => `<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('')}</ul></div>`).join('')}
      </div>
      <h3 class="h-s">Interests</h3>
      <ul class="chips">${C.about.interests.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </div>
  </section>`;

const contact = `
  <section class="ch contact" id="contact" data-station="contact" aria-labelledby="contact-h">
    <div class="col">
      <h2 id="contact-h" class="h-xxl"><span>Got an idea?</span> <span>Let’s figure it out.</span></h2>
      <p class="body">${esc(P.status)}. The fastest way to reach me is email.</p>
      <div class="cta">
        <a class="btn btn-solid" href="mailto:${esc(P.email)}">Email me</a>
        <button class="btn" type="button" data-copy="${esc(P.email)}">Copy email</button>
        <button class="btn" type="button" data-cv>Résumé</button>
      </div>
      <p class="mail">${esc(P.email)}</p>
      <ul class="socials">${P.socials.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}${ARROW}</a></li>`).join('')}</ul>
      <img class="fb fb-photo" src="${C.contactPhoto.src}" alt="${esc(C.contactPhoto.alt)}" width="750" height="1100" loading="lazy">
      <p class="closing">${esc(C.closing)}</p>
    </div>
  </section>`;

const tags = (list, set) => `<ul class="tags" data-tags="${set}" aria-hidden="true">${list.map(([e, w]) => `<li><span>${e}</span>${esc(w)}</li>`).join('')}</ul>`;

export function renderReel() {
  return `
  <a class="skip" href="#work">Skip to work</a>
  <canvas id="gl" aria-hidden="true"></canvas>
  <div class="ld" aria-hidden="true"><i></i></div>
  <div class="intro-flash" aria-hidden="true"></div>

  <header class="bar">
    <a class="brand" href="#top" aria-label="aryannone, back to top">${LOGO}<span>aryannone</span></a>
    <nav aria-label="Sections">
      <a href="#work">Work</a><a href="#journal">Journal</a><a href="#about">About</a><a href="#contact">Contact</a>
    </nav>
    <button class="btn btn-sm" type="button" data-cv>Résumé</button>
  </header>

  <div class="rail" aria-hidden="true"><i></i></div>
  ${tags(P.photoTags, 'hero')}
  ${tags(C.contactPhoto.tags, 'contact')}

  <main id="top">
    <section class="ch hero" data-station="hero" aria-labelledby="hero-h">
      <div class="col">
        <p class="status"><i></i>${esc(P.status)}</p>
        <h1 id="hero-h" class="name">${P.name.split(' ').map((w) => `<span class="w"><span>${esc(w)}</span></span>`).join(' ')}</h1>
        <p class="tagline">${esc(P.tagline.join(''))}</p>
        <ul class="proof">${P.proof.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        <div class="cta">
          <a class="btn btn-solid" href="#work">See my work</a>
          <a class="btn" href="mailto:${esc(P.email)}">Email me</a>
        </div>
        <img class="fb fb-photo" src="${P.photo}" alt="${esc(P.photoAlt)}" width="895" height="1100">
      </div>
      <div class="built">
        <p>Things I’ve built so far</p>
        <ul>
          ${C.ventureOrder.map((id) => byId[id]).map((v) => `<li><b>${esc(v.name)}</b><span>${esc(v.tagline)}</span></li>`).join('')}
        </ul>
      </div>
    </section>

    <div id="work">${work}</div>
    ${journal}
    ${about}
    ${contact}
  </main>

  <div class="cv-panel" role="dialog" aria-modal="true" aria-label="Résumé" hidden>
    <div class="cv-sheet">
      <div class="cv-tools">
        <a class="btn btn-solid btn-sm" href="${C.resume.pdf}" download>Download PDF</a>
        <button class="btn btn-sm" type="button" data-close>Close</button>
      </div>
      ${resumeHTML()}
    </div>
  </div>
  <p class="toast" role="status" aria-live="polite"></p>`;
}
