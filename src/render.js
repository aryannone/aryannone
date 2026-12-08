// Turns content.js into the page markup.
// Text that should turn into grey bars in Sketch mode is wrapped in <span class="t">.
import * as C from './content.js';
import { resumeHTML } from './resume.js';

export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const t = (s) => `<span class="t">${s}</span>`; // trusted markup from content.js (allows <b>)

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

// ---------- screens inside each case-study frame ----------
const screens = {
  'portfolio-verse': [
    `<div class="scr s-blank">
       <span class="caret">Your portfolio</span>
       <span class="q" style="left:7%;top:14%">Which layout?</span>
       <span class="q" style="right:8%;top:26%">What do I even write?</span>
       <span class="q" style="left:12%;bottom:18%">How do I put it online?</span>
       <span class="q" style="right:10%;bottom:9%">Do I need to code?</span>
     </div>`,
    `<div class="scr s-tpls">
       <div class="tpl"><u style="width:60%"></u><u></u><div class="ph"></div><u style="width:80%"></u></div>
       <div class="tpl pick"><u style="width:45%"></u><div class="ph"></div><u></u><u style="width:70%"></u></div>
       <div class="tpl"><div class="ph"></div><u style="width:55%"></u><u></u><u style="width:65%"></u></div>
     </div>`,
    `<div class="scr s-mini" data-mini>
       <div class="mini-side"><span class="mini-av">RS</span><b>Riya Sharma</b><small>UX student · Pune</small><small>Designing calm interfaces for busy people.</small></div>
       <div class="mini-main"><h4>SKILLS</h4><div class="mini-tags"><span>Figma</span><span>Research</span><span>Prototyping</span></div><h4>PROJECTS</h4><div class="mini-cards"><div><i></i>Campus app redesign</div><div><i></i>Café ordering flow</div></div></div>
       <div class="swatches" role="group" aria-label="Template colour"><small>Theme</small>
         ${[['#16443a', 'Forest'], ['#1f45d6', 'Blue'], ['#c2410c', 'Rust'], ['#7c2d92', 'Plum']]
           .map(([c, n], i) => `<button type="button" style="background:${c}" aria-label="${n}" aria-pressed="${!i}" data-c="${c}"></button>`)
           .join('')}
       </div>
     </div>`,
    `<div class="scr s-shot ph"><img src="/img/pv-home.jpg" alt="Portfolio-Verse home page: Your portfolio, ready in ten minutes" width="1200" height="990" loading="lazy"><span class="live">Live · portfolio-verse-tau.vercel.app</span></div>`,
  ],
  'my-library-app': [
    `<div class="scr s-register">
       <div class="ledger">
         <b>Student register</b>
         ${['Ravi · seat 12 · fees ✓', 'Pooja · seat 7 · fees ?', 'Amit · seat 12 ?? · paid cash', 'Neha · seat 3 · left early', 'Sahil · fees due', '…'].map((l, i) => `<span style="--r:${(i % 2 ? 1 : -1) * 0.6}deg">${l}</span>`).join('')}
       </div>
       <span class="q" style="right:7%;top:16%">Who paid this month?</span>
       <span class="q" style="right:12%;bottom:22%">Is seat 12 free?</span>
       <span class="q" style="left:8%;bottom:8%">Where's last month's sheet?</span>
     </div>`,
    `<div class="scr s-calls">
       <div class="call"><span class="call-av">LO</span><div><b>Library owner</b><small>Calling… 02:41</small></div><span class="call-dot"></span></div>
       <div class="notes"><b>What owners care about</b>
         <label><input type="checkbox" checked tabindex="-1"> Who has paid, who hasn't</label>
         <label><input type="checkbox" checked tabindex="-1"> Which seats are free right now</label>
         <label><input type="checkbox" checked tabindex="-1"> Daily attendance without a register</label>
         <label><input type="checkbox" tabindex="-1"> Next: smart library features</label>
       </div>
     </div>`,
    `<div class="scr s-seats" data-seats>
       <div class="seat-head"><b>Morning shift</b><span><b data-seat-count>0</b> / 40 seats filled</span></div>
       <div class="seat-grid">${Array.from({ length: 40 }, (_, i) => `<button type="button" class="seat" data-i="${i + 1}"></button>`).join('')}</div>
       <div class="seat-legend"><span><i class="lg-free"></i>Free</span><span><i class="lg-taken"></i>Booked</span></div>
     </div>`,
    `<div class="scr s-brand">
       <img class="brand-logo" src="/img/mla-logo.jpg" alt="My Library App logo" width="400" height="400" loading="lazy">
       <div class="ph brand-card"><img src="/img/mla-card.jpg" alt="My Library App business card designed by Aryan" width="1000" height="798" loading="lazy"></div>
       <span class="live">In development · mylibraryapp.in</span>
     </div>`,
  ],
  'ipl-auction': [
    `<div class="scr s-reg">
       <div class="reg-count"><b data-reg>500+</b><span>registrations</span></div>
       <div class="reg-arrow" aria-hidden="true">→</div>
       <div class="reg-count fin"><b>36</b><span>finale seats</span></div>
       <div class="dots" aria-hidden="true">${Array.from({ length: 120 }, (_, i) => `<i${i % 14 === 0 ? ' class="in"' : ''}></i>`).join('')}</div>
     </div>`,
    `<div class="scr s-rules">
       <div class="rule"><b>1</b><span>Two players, one private room</span></div>
       <div class="rule"><b>2</b><span>Five players on the block, each with a base price and points</span></div>
       <div class="rule"><b>3</b><span>A strategy phase before bidding starts</span></div>
       <div class="rule"><b>4</b><span>₹10 crore each. Best 5-player team wins on points and budget left</span></div>
     </div>`,
    `<div class="scr s-auction" data-auction>
       <div class="au-top"><span>You <b data-au-you>₹10.0 Cr</b></span><span class="au-round" data-au-round>Player 1 / 5</span><span>Rival <b data-au-rival>₹10.0 Cr</b></span></div>
       <div class="au-card"><small data-au-role>Top-order batter</small><b data-au-pts>88 pts</b><span>Current bid <strong data-au-bid>₹1.0 Cr</strong></span><em data-au-lead>Base price. Your move.</em><span class="sold" data-au-sold hidden>SOLD</span></div>
       <div class="au-actions"><button type="button" data-au-bidbtn>Bid +₹0.5 Cr</button><button type="button" class="ghost" data-au-pass>Pass</button></div>
       <p class="au-team" data-au-team>Your team: none yet</p>
     </div>`,
    `<div class="scr s-shot ph"><img src="/img/ipl-home.jpg" alt="IPL Auction Showdown 1v1 game home screen" width="900" height="949" loading="lazy"><span class="live amber">Pitched concept · built &amp; playtested</span></div>`,
  ],
};

// a number that belongs to the work around it (counts up when it is drawn)
const stat = (x) =>
  `<div class="stat">${x.text ? `<b>${esc(x.text)}</b>` : `<b data-count="${x.n}" data-suffix="${esc(x.suffix || '')}" aria-hidden="true">0${esc(x.suffix || '')}</b><span class="sr-only">${x.n}${esc(x.suffix || '')}</span>`}<span>${esc(x.label)}</span></div>`;

function caseStudy(cs, n, next) {
  const sc = screens[cs.id];
  return `
  <section class="cs" id="${cs.id}" aria-labelledby="${cs.id}-title">
    <div class="cs-grid pad">
      <div class="cs-flow">
        <header class="cs-intro">
          <p class="cs-num">${t(`Case study ${n}`)}</p>
          <h3 class="disp" id="${cs.id}-title">${t(esc(cs.title))}</h3>
          <p class="cs-role">${t(esc(cs.role))}</p>
          ${cs.facts ? `<dl class="cs-facts">${cs.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${t(esc(v))}</dd></div>`).join('')}</dl>` : ''}
          ${cs.stats ? `<div class="cs-stats">${cs.stats.map(stat).join('')}</div>` : ''}
        </header>
        ${cs.steps.map((s, i) => `
          <article class="step" data-step="${i}">
            <p class="step-tab"><span class="step-n">${String(i + 1).padStart(2, '0')} / ${String(cs.steps.length).padStart(2, '0')}</span>${esc(s.tab)}</p>
            <h4 class="disp">${t(s.h)}</h4>
            <p>${t(s.p)}</p>
            ${i === cs.steps.length - 1 && cs.link ? `<a class="go" href="${esc(cs.link.url)}" target="_blank" rel="noopener">${esc(cs.link.label)} ${ARROW}</a>` : ''}
          </article>`).join('')}
        ${cs.learned ? `<aside class="cs-learn"><p class="cs-learn-k">What I learned</p><p class="cs-learn-q">${t(esc(cs.learned))}</p></aside>` : ''}
        <a class="cs-next" href="#${esc(next.id)}">Next: ${esc(next.title)} <span aria-hidden="true">→</span></a>
      </div>
      <div class="cs-stick">
        <div class="cs-stick-in">
          <div class="rail" role="group" aria-label="${esc(cs.title)} steps">${cs.steps.map((s, i) => `<button type="button" data-goto="${i}"${i ? '' : ' class="on"'}>${esc(s.tab)}</button>`).join('')}</div>
          <div class="frame">
            <div class="chrome"><i></i><i></i><i></i><span data-url>${esc(cs.urls[0])}</span></div>
            <div class="screens">${sc.join('')}</div>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

// Portfolio-Verse's own mark (cap, round head, open-book legs), drawn so the parts can animate
export const PV_MARK = `<svg class="pv-mark" viewBox="0 0 650 800" aria-hidden="true">
  <g fill="none" stroke="currentColor" stroke-width="34" stroke-linejoin="round" stroke-linecap="round">
    <g class="pv-leg pv-leg-l"><path d="M240 482H325L198 770 25 768Z"/></g>
    <g class="pv-leg pv-leg-r"><path d="M332 482H415L620 770H450Z"/></g>
  </g>
  <circle class="pv-head" cx="330" cy="312" r="138" fill="#8c52ff"/>
  <g class="pv-cap" fill="none" stroke="currentColor" stroke-width="34" stroke-linejoin="round" stroke-linecap="round">
    <path d="M155 69 425 25 360 133C250 150 180 215 162 340L25 345Z"/>
    <path class="pv-tassel" d="M70 345V440"/>
  </g>
</svg>`;

// a cut-out photo in a circle of the theme colour, head over the top edge, with little tags around it
const circlePhoto = (src, alt, tags, attrs = 'loading="lazy"') => `
  <div class="cframe cframe-anim ph">
    <span class="cdisc"></span>
    <svg class="cring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" pathLength="100"/></svg>
    <div class="cimg"><img src="${esc(src)}" alt="${esc(alt)}" width="895" height="1100" ${attrs}></div>
    <span class="cline" aria-hidden="true"></span>
  </div>
  <ul class="ctags" aria-hidden="true">${tags.map(([e, w], i) => `<li style="--i:${i}"><span><b>${e}</b>${esc(w)}</span></li>`).join('')}</ul>`;

// one logo + name + tagline (used by the loading screen and the hero footer)
const venture = (v, cls) => `
  <li class="${cls}" data-v="${v.id}">
    <span class="${cls}-logo ${v.shape}">${v.logo ? `<img src="${esc(v.logo)}" alt="" width="96" height="96">` : PV_MARK}</span>
    <span class="${cls}-text"><b>${esc(v.name)}</b><small>${esc(v.tagline)}</small></span>
  </li>`;

export function renderPage() {
  const p = C.profile;
  return `
  <div class="loader" aria-hidden="true">
    <svg class="ld-m" viewBox="-6 -6 112 128">
      <path class="ld-body" d="M50 4 L94 112 L50 84 L6 112 Z"/>
      <path class="ld-tri" d="M50 42 L60.5 61 L39.5 61 Z"/>
    </svg>
    <span class="ld-shadow"></span>
    <span class="ld-flash"></span>
    <span class="ld-name"></span>
    <p class="ld-cap">Things I’ve built so far</p>
    <ul class="ld-items">${C.ventures.map((v) => venture(v, 'ld')).join('')}</ul>
  </div>
  <a class="skip" href="#main">Skip to content</a>
  <header class="bar pad">
    <a class="mark" href="#top" aria-label="${esc(p.name)} (aryannone), back to top">
      <svg class="mark-a" viewBox="-6 -6 112 128" aria-hidden="true"><path class="ld-body" d="M50 4 L94 112 L50 84 L6 112 Z"/><path d="M50 42 L60.5 61 L39.5 61 Z" fill="#fff"/></svg>
      <span>aryannone</span>
    </a>
    <nav class="nav" aria-label="Sections"><a href="#work">Work</a><a href="#journal">Experience</a><a href="#about">About</a><a href="#contact">Contact</a></nav>
    <button class="cv-btn" type="button" data-cv-open aria-haspopup="dialog">Résumé</button>
  </header>

  <main class="site" id="main" tabindex="-1">
    <section class="hero" id="top" aria-label="Introduction">
      <div class="stage" data-stage>
        <div class="layer final" data-final>
          <div class="hgrid pad">
            <div class="hcopy">
              <p class="hstatus" data-b><span class="hstatus-dot" aria-hidden="true"></span>${t(esc(p.status))}</p>
              <p class="hi" data-b>${t('Hi, I’m')}</p>
              <h1 class="disp" data-b><span class="note" style="top:-26px;right:0">H1 · my name, loud</span>${t(esc(p.name))}</h1>
              <p class="line" data-b><span class="note" style="top:-26px;left:0">Tagline · one line, says who I am</span>${t(`${esc(p.tagline[0])}<em>${esc(p.tagline[1])}</em>`)}</p>
              <p class="proof" data-b><span class="note" style="top:-26px;left:0">Proof · the strongest facts first</span>${p.proof.map((f) => t(esc(f))).join('<i aria-hidden="true">·</i>')}</p>
              <div class="hcta" data-b><span class="note" style="top:-26px;left:0">CTA · one clear next step</span><a class="btn" href="#work">See my work <span aria-hidden="true">↓</span></a></div>
            </div>
            <div class="pwrap" data-b>
              <span class="note" style="top:-30px;left:0">photo.png · circle frame · head out</span>
              ${circlePhoto(p.photo, p.photoAlt, p.photoTags, 'fetchpriority="high"')}
              <div class="selbox" aria-hidden="true"><i></i><i></i><i></i><i></i><b>Aryan.png · Final</b></div>
            </div>
          </div>
        </div>
        <div class="sweep" aria-hidden="true"></div>
        <p class="status"><span data-st-label>Wireframe</span> <b data-st-val></b> <button type="button" class="replay" data-replay hidden>Replay build ↺</button></p>
        <p class="hint" aria-hidden="true">Scroll <span>↓</span></p>
        <ul class="hfoot pad" aria-label="Things I’ve built and run">
          ${C.ventureOrder.map((id) => venture(C.ventures.find((v) => v.id === id), 'hf')).join('')}
        </ul>
      </div>
    </section>

    <section class="mani pad" aria-label="How I work">
      <div class="in"><p class="disp" data-mani>${esc(C.manifesto)}</p></div>
    </section>

    <div id="work">
      <div class="work-intro pad"><h2 class="disp">${t('Things I’ve built')}</h2><p>${t('Three products, three stories. Each one has something to try.')}</p></div>
      ${C.caseStudies.map((cs, i, all) => caseStudy(cs, i + 1, all[i + 1] || { id: 'journal', title: 'Builder’s journal' })).join('')}
    </div>

    <section class="journal" id="journal" aria-label="Builder's journal">
      <div class="jpin">
      <div class="jhead pad">
        <div><h2 class="disp">${t('Builder’s journal')}</h2><p>${t('Experiences, experiments and events that shaped how I learn and build.')}</p></div>
        <div class="jbtns"><button type="button" data-j="-1" aria-label="Previous">←</button><button type="button" data-j="1" aria-label="Next">→</button></div>
      </div>
      <div class="jstrip pad" data-strip tabindex="0" aria-label="Journal entries, scroll sideways">
        ${C.journal.map((j, i) => `
          <figure class="jcard" style="--r:${[-1.5, 1.2, -0.8, 1.6, -1.2, 0.9, -1.4][i % 7]}deg">
            ${j.stat ? `<div class="jstat">${stat(j.stat)}</div>` : ''}
            <div class="jimg ph${j.photo ? '' : ' empty'}" style="${j.bg ? `background:${j.bg}` : ''}">${j.photo ? `<img src="${esc(j.photo)}" alt="${esc(j.alt || '')}" loading="lazy" style="object-fit:${j.fit || 'cover'}">` : `<span>${esc(j.placeholder || j.title)}</span>`}</div>
            <figcaption><small>${t(esc(j.when))}</small><b>${t(esc(j.title))}</b><span>${t(esc(j.text))}</span></figcaption>
          </figure>`).join('')}
      </div>
      <button type="button" class="jskip" data-jskip>Skip ↓</button>
      </div>
    </section>

    <section class="about pad" id="about" aria-label="About">
      <div class="agrid">
        <div class="apic">
          <div class="photo ph"><img src="${esc(C.about.photo)}" alt="${esc(C.about.photoAlt)}" width="700" height="1244" loading="lazy"></div>
          <div class="selbox" aria-hidden="true"><i></i><i></i><i></i><i></i><b>Off the clock</b></div>
        </div>
        <div class="acopy">
          <h2 class="disp">${t(esc(C.about.title))}</h2>
          ${C.about.paragraphs.map((x) => `<p>${t(esc(x))}</p>`).join('')}
          <ul class="tags">${C.about.interests.map((x) => `<li>${t(esc(x))}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="cols">
        <div id="education">
          <h3>${t('Education')}</h3>
          <ol class="edu">${C.education.map((e) => `<li><span class="yr">${t(esc(e.years))}</span><b>${t(esc(e.school))}</b><span>${t(esc(e.detail))}</span></li>`).join('')}</ol>
        </div>
        <div id="skills">
          <h3>${t('Toolkit')}</h3>
          <div class="kit">${C.toolkit.map((g) => `<div><h4>${t(esc(g.group))}</h4><ul>${g.items.map(([a, b]) => `<li><b>${t(esc(a))}</b><span>${t(esc(b))}</span></li>`).join('')}</ul></div>`).join('')}</div>
        </div>
      </div>
    </section>

    <section class="contact pad" id="contact" aria-label="Contact">
      <div class="cpic">${circlePhoto(C.contactPhoto.src, C.contactPhoto.alt, C.contactPhoto.tags)}</div>
      <h2 class="disp"><span class="c-l1">${t('Got an idea?')}</span> <span class="acc c-l2">${t('Let’s figure it out.')}</span></h2>
      <div class="crow">
        <a class="btn c-mail" href="mailto:${esc(p.email)}" data-magnet>${esc(p.email)}</a>
        <button class="btn ghost" type="button" data-copy aria-label="Copy email address">Copy email</button>
        <span class="crow-br" aria-hidden="true"></span>
        ${p.socials.map((s) => `<a class="btn ghost" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} ${ARROW}</a>`).join('')}
      </div>
      <p class="closing">${t(esc(C.closing))}</p>
    </section>
  </main>
  <nav class="dock" aria-label="Quick navigation" data-dock>
    <a href="#about" data-dock-link="about">About</a>
    <a href="#work" data-dock-link="work">Work</a>
    <a href="#journal" data-dock-link="journal">Experience</a>
    <a href="#skills" data-dock-link="skills">Skills</a>
    <a href="#education" data-dock-link="education">Education</a>
    <a href="#contact" data-dock-link="contact">Contact</a>
    <button type="button" class="dock-cv" data-cv-open aria-haspopup="dialog">Résumé</button>
  </nav>

  <div class="cvwrap" data-cv hidden>
    <div class="cv-back" data-cv-close></div>
    <div class="cv-panel" role="dialog" aria-modal="true" aria-labelledby="cv-label" data-lenis-prevent>
      <div class="cv-bar">
        <b id="cv-label">Résumé</b>
        <a class="cv-dl" href="${esc(C.resume.pdf)}" download>Download PDF</a>
        <button type="button" class="cv-x" data-cv-close aria-label="Close résumé">✕</button>
      </div>
      <div class="cv-sheet">${resumeHTML()}</div>
    </div>
  </div>
  <div class="toast" role="status" aria-live="polite"></div>`;
}
