# Sketch to Screen · portfolio source

**Sketch to Screen** is a portfolio that renders itself as you scroll. The page starts as a wireframe, a render line sweeps across it, and it turns into the finished design. Three case studies stay pinned while their screens change, and each has something to try.

## Edit the content

Everything the site says is in **`src/content.js`**: profile, case studies, numbers, journal entries, education, toolkit and links. Photos live in `public/img/` and are referenced as `/img/name.jpg`.

The résumé (the **Résumé** button and `public/Aryan-Kumar-Singh-Resume.pdf`) comes from `resume` in the same file and is laid out by `src/resume.js`. The downloadable PDF is Aryan's own résumé file; replace it with a new version when the résumé changes, and keep `resume` in `content.js` matching it.

Journal entries with `photo: ''` show a labelled placeholder. Add the photo to `public/img/` and set the path to replace it.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## How it is built

- `src/render.js`: turns the content into markup, including the screens inside each case-study frame
- `src/main.js`: the scroll scenes (render sweep, word-by-word manifesto, pinned steps), Sketch/Final mode, seat map, auction game, journal strip, count-ups
- `src/styles.css`: the design. Text wrapped in `.t` turns into grey bars in Sketch mode, and `.ph` images turn into crossed boxes

Plain JavaScript and CSS with [Vite](https://vitejs.dev). No animation library. It respects reduced-motion settings, and works with a keyboard and on phones.
