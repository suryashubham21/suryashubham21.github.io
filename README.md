# Shubham Suryawanshi · Portfolio

**Live site:** https://suryashubham21.github.io

My architecture and sustainability portfolio. I studied architecture at MANIT Bhopal (B.Arch, 2020–2025), worked at Larsen & Toubro, and I'm now an M.Tech student in Sustainable Technologies at IISc Bengaluru.

![Portfolio preview](thumb.jpg)

## What's inside

- **Anant**: my B.Arch thesis (a cultural centre on the Sabarmati riverfront), with a 3D relief model raised from the plans
- **The Nexora**: an MCA Pune cricket clubhouse, accommodation, museum and training centre, with a kinetic facade you can switch between stages
- **Intellion**, **working drawings**, **internship work** and other design projects
- **Interiors** and an **exhibition hall** you scroll through to see the renders
- **IISc research**: course sheets on concrete technology, design of experiments, renewable energy and wastewater, turned into interactive charts
- **Lab**: research and side projects
  - **Current research**: AI-optimised second-life solar walls (reusing retired solar panels as building walls), shown with images from an early prototype
  - **BIM Gesture Viewer**: steer a building model with hand gestures through a webcam. Live demo: https://suryashubham21.github.io/bim-gesture-viewer/ · Code: https://github.com/suryashubham21/bim-gesture-viewer
  - **JEEPrepAI**: JEE Main mock tests on an NTA-style exam console. Live demo: https://suryashubham21.github.io/jeeprepai/ · Code: https://github.com/suryashubham21/jeeprepai
  - **Daily internship agent**: a scheduled AI agent that scans openings each morning and updates a tracker, my calendar and an email digest
- **Atelier**: sketches, paintings and wall art
- **Studio Guide**: a small Q&A helper that answers questions about my work

## Credits: who did what

| Part | Made by |
|---|---|
| Architectural designs, 3D models, renders, drawings, sketches and paintings | **Me** |
| IISc course work, analysis and A1 sheets | **Me**. Some sheets are group projects: ST 214 (Group 4, with Subrata Maharana, Keshavraj S and Karan Raj) and Smart India Hackathon 2026 (Team EcoGenesis). Each sheet names its team. |
| Content, text, layout choices and site direction | **Me** |
| Website code (HTML, CSS, JavaScript) | Written with AI assistance (**Claude** by Anthropic). I provided the brief, all the content and the design direction, and shaped the site through many rounds of feedback. |
| Lab projects (code) | Same approach: I set the brief, made the design and engineering decisions and tested the results; the code was written with Claude. The HIG apartment model in the BIM viewer is my own SketchUp model. |

## How it's built

It's a plain static website with no build step:

- `index.html`: the page and its styles
- `js/`: interactivity (`app.js`), the 3D scenes (`scenes.js`), charts (`charts.js`), the Studio Guide (`bot.js`) and all content and text (`data.js`)
- `img/`, `r/`, `mca/`, `iisc/`: images in WebP format. Files ending in `-t` and `-m` are smaller thumbnails.
- `m/`: data for the Anant 3D relief model
- `lab/`: images for the Lab section
- `jeeprepai/`: the JEEPrepAI demo (one HTML file; AI features are off in this public copy)
- `bim-gesture-viewer/`: a production build of the BIM Gesture Viewer (three.js, web-ifc, MediaPipe). The hand-tracking model is fetched from Google at runtime
- Libraries loaded from public CDNs: [three.js](https://threejs.org) r128 for 3D, [Lenis](https://lenis.darkroom.engineering) for smooth scrolling, and Google Fonts

## Run it on your computer

Some features load files with `fetch`, so open the site through a small local server instead of double-clicking `index.html`:

```bash
cd portfolio-folder
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## Contact

- Email: suryashubham24@gmail.com
- LinkedIn: [linkedin.com/in/shubhamsuryawanshi21](https://www.linkedin.com/in/shubhamsuryawanshi21)

## Copyright

© 2026 Shubham Suryawanshi. All rights reserved.

The designs, renders, drawings, sketches and sheets in this repository are my original work. Please don't reuse them without my permission. You're welcome to read the code to learn from it.
