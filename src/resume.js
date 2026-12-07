// The résumé sheet. Used by the Résumé panel on the site and to print the PDF,
// so the two always match. Plain, scannable, one page.
import { resume as R } from './content.js';

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function resumeHTML() {
  return `
  <article class="cv">
    <header class="cv-head">
      <h2 class="cv-name">${esc(R.name)}</h2>
      <p class="cv-title">${esc(R.title)}</p>
      <ul class="cv-contact">
        ${R.contact.map(([k, v, url]) => `<li><span>${esc(k)}</span>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(v)}</a>` : esc(v)}</li>`).join('')}
      </ul>
    </header>

    <section class="cv-sec">
      <h3>About</h3>
      <p>${esc(R.summary)}</p>
    </section>

    <section class="cv-sec">
      <h3>Education</h3>
      ${R.education.map(([what, where, grade, note]) => `
        <div class="cv-item cv-tight">
          <div class="cv-row"><b>${esc(what)}</b>${grade ? `<span class="cv-grade">${esc(grade)}</span>` : ''}</div>
          <p class="cv-org">${esc(where)}</p>
          ${note ? `<p>${esc(note)}</p>` : ''}
        </div>`).join('')}
    </section>

    <section class="cv-sec">
      <h3>Experience &amp; leadership</h3>
      ${R.experience.map((x) => `
        <div class="cv-item">
          <div class="cv-row"><b>${esc(x.role)}</b><span class="cv-when">${esc(x.when)}</span></div>
          <p class="cv-org">${esc(x.org)}</p>
          <ul>${x.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        </div>`).join('')}
    </section>

    <section class="cv-sec">
      <h3>Selected projects</h3>
      ${R.projects.map((x) => `
        <div class="cv-item">
          <div class="cv-row"><b>${esc(x.name)}</b></div>
          <p class="cv-org">${esc(x.note)}</p>
          <ul>${x.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        </div>`).join('')}
    </section>

    <section class="cv-sec">
      <h3>Skills</h3>
      <dl class="cv-skills">${R.skills.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </section>

    <section class="cv-sec">
      <h3>Additional</h3>
      <ul>${R.additional.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    </section>
  </article>`;
}

// Styles for the sheet; shared by the site and the PDF.
export const resumeCSS = `
.cv { --cv-ink: #111; --cv-mute: #555; --cv-line: #e4e4e0; --cv-acc: #951545;
  color: var(--cv-ink); font: 10.5pt/1.45 Inter, system-ui, sans-serif; }
.cv a { color: inherit; text-decoration: none; }
.cv-head { padding-bottom: 12px; border-bottom: 2px solid var(--cv-ink); }
.cv-name { margin: 0; font: 900 26pt/1 Archivo, Inter, sans-serif; font-stretch: 125%; letter-spacing: -.02em; }
.cv-title { margin: 6px 0 0; color: var(--cv-mute); font-weight: 500; }
.cv .cv-contact { padding: 0; }
.cv-contact { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 2px 16px; font-size: 9pt; }
.cv-contact span { color: var(--cv-mute); margin-right: 6px; }
.cv-sec { margin-top: 14px; }
.cv-sec h3 { margin: 0 0 6px; font: 800 9.5pt Inter, sans-serif; letter-spacing: .08em; text-transform: uppercase; color: var(--cv-acc); border-bottom: 1px solid var(--cv-line); padding-bottom: 4px; }
.cv-item { margin-bottom: 8px; break-inside: avoid; }
.cv-tight { margin-bottom: 5px; }
.cv-row { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
.cv-when { color: var(--cv-mute); font-size: 9pt; white-space: nowrap; }
.cv-grade { font-weight: 700; white-space: nowrap; }
.cv-org { margin: 0; color: var(--cv-mute); }
.cv p { margin: 2px 0 0; }
.cv ul { margin: 3px 0 0; padding-left: 16px; }
.cv li { margin: 1px 0; }
.cv-skills { margin: 0; display: grid; gap: 3px; }
.cv-skills div { display: grid; grid-template-columns: 190px 1fr; gap: 10px; }
.cv-skills dt { font-weight: 600; }
.cv-skills dd { margin: 0; }
.cv-interests { margin-top: 6px !important; }
@media (max-width: 560px) {
  .cv-skills div { grid-template-columns: 1fr; gap: 0; }
}
`;
