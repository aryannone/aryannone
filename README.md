<a href="https://aryannone.vercel.app">
  <img src="public/og.png" alt="Aryan Kumar Singh: I learn things, build things, and figure things out." width="100%">
</a>

<p align="center">
  <a href="https://aryannone.vercel.app"><img src="https://img.shields.io/badge/Portfolio-aryannone.vercel.app-111111?style=flat-square&logo=vercel&logoColor=white" alt="Portfolio"></a>
  <a href="https://www.linkedin.com/in/aryan-kr-singh-6a7978384"><img src="https://img.shields.io/badge/LinkedIn-Aryan%20Kumar%20Singh-0A66C2?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
  <a href="mailto:aryan.singh.ds28@gmail.com"><img src="https://img.shields.io/badge/Email-aryan.singh.ds28-D14836?style=flat-square&logo=gmail&logoColor=white" alt="Email"></a>
  <a href="https://aryannone.vercel.app/Aryan-Kumar-Singh-Resume.pdf"><img src="https://img.shields.io/badge/Résumé-PDF-E8492C?style=flat-square&logo=readthedocs&logoColor=white" alt="Résumé"></a>
</p>

## Hi, I'm Aryan 👋

I'm a **Data Science student at IIT Madras** who learns by building. I care less about code for its own sake and more about turning an idea into something people can actually use: finding the problem, shaping the product, and getting it out the door.

- 🎓 BS in Data Science and Applications, **IIT Madras** (2025 – 2029)
- 📚 **COO at [My Library App](https://mylibraryapp.in)**: a management tool for study libraries
- 🧭 Co-founded **Mentor Bros**, a JEE mentorship community that grew to 500+ students
- 🎨 Currently learning **UI/UX**, JavaScript, and how good products get made

## What I've built

| Project | What it is | Status |
| --- | --- | --- |
| **[Portfolio-Verse](https://portfolio-verse-tau.vercel.app)** | Make a portfolio in minutes: fill in a form, pick a template, publish with your own link or download the HTML. I found the problem, shaped the product and UX, and built it with AI-assisted development. | 🟢 Live, free in beta |
| **[My Library App](https://mylibraryapp.in)** | Student records, seats, payments and attendance in one place for study libraries that still run on paper registers. I run outreach to library owners and coordinate the teams building it. | 🟡 In progress |
| **[Sketch to Screen](https://aryannone.vercel.app)** | My portfolio: the page starts as a wireframe and renders into the finished design as you scroll. Plain JavaScript and CSS, no animation library. Source is in this repo. | 🟢 Live |
| **IPL Auction Showdown 1v1** | A head-to-head cricket auction game (₹10 crore, 5-player teams) designed to shortlist 36 finalists from 500+ registrations. Pitched, playtested, and I hosted the live finale. | 💡 Concept |

## Toolkit

<p>
  <img src="https://skillicons.dev/icons?i=python,js,html,css,vite,vercel,git,github,figma&theme=light" alt="Python, JavaScript, HTML, CSS, Vite, Vercel, Git, GitHub, Figma">
</p>

Honest levels, not wishful percentages:

- **Python**: comfortable with the basics
- **JavaScript**: practising
- **HTML & CSS**: some practice
- **AI-assisted development**: my go-to for rapid prototyping
- **Product & people**: problem finding, product planning, team coordination, user outreach, public speaking and hosting

## Outside the code

🏸 Badminton · 🏏 Cricket · ♟️ Strategy games · 🎵 Music · ✈️ Travel · 🎭 3rd prize in the stage play at Kashiyatra '26, IIT BHU

> *I don't wait to know everything. I start, learn on the way, and figure it out.*

---

<details>
<summary><b>About this repository</b> (the source of my portfolio site)</summary>

<br>

**Sketch to Screen** is a portfolio that renders itself as you scroll. The page starts as a wireframe, a render line sweeps across it, and it turns into the finished design. Three case studies stay pinned while their screens change, and each has something to try.

### Edit the content

Everything the site says is in **`src/content.js`**: profile, case studies, numbers, journal entries, education, toolkit and links. Photos live in `public/img/` and are referenced as `/img/name.jpg`.

The résumé (the **Résumé** button and `public/Aryan-Kumar-Singh-Resume.pdf`) comes from `resume` in the same file and is laid out by `src/resume.js`. The PDF is a generated file, so after editing the résumé text it has to be generated again.

Journal entries with `photo: ''` show a labelled placeholder. Add the photo to `public/img/` and set the path to replace it.

### Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

### How it is built

- `src/render.js`: turns the content into markup, including the screens inside each case-study frame
- `src/main.js`: the scroll scenes (render sweep, word-by-word manifesto, pinned steps), Sketch/Final mode, seat map, auction game, journal strip, count-ups
- `src/styles.css`: the design. Text wrapped in `.t` turns into grey bars in Sketch mode, and `.ph` images turn into crossed boxes

Plain JavaScript and CSS with [Vite](https://vitejs.dev). No animation library. It respects reduced-motion settings, and works with a keyboard and on phones.

</details>
