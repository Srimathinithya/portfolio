# Srimathi Sekaran — Data in Orbit

An animated portfolio for Srimathi Sekaran, Junior Data Engineer. Built with plain HTML, CSS, JavaScript, and Canvas; no framework, API key, npm installation, or build step required.

## Preview

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` directly also works. Clipboard support depends on the browser and secure context; a manual-copy fallback is included.

## Design & interaction

- A rotating, pointer-responsive data globe with projected particles and orbital packets.
- Dark forest tones, lime accents, oversized typography, and a lavender access-platform case study.
- Scroll reveals, an animated skills ribbon, project artwork, gentle pointer tilt, and lifecycle highlights.
- Eleven filterable projects and accessible native dialogs for project details.
- Four interactive pipeline stages, experience timeline, expandable skills, and resume download.
- Motion toggle with local preference persistence and automatic respect for system reduced-motion settings.
- Canvas rendering pauses when off screen or the browser tab is hidden; pixel density is capped.
- Semantic navigation, keyboard focus, Escape-to-close dialogs, mobile menu, clipboard fallback, and static content without JavaScript.

Animations and the pipeline explorer are conceptual illustrations, not live operational data. Experience and metrics follow the supplied resume. Existing project source links are retained; the Credential Management Platform links to its case study because no public source repository was supplied.

## Upload to GitHub

Download and extract `portfolio-animated.zip`. Assuming your existing repository is at `~/Downloads/portfolio`:

```bash
cd ~/Downloads
unzip portfolio-animated.zip -d portfolio-animated
cd ~/Downloads/portfolio
git pull --ff-only origin main
cp ~/Downloads/portfolio-animated/portfolio-main/{index.html,styles.css,script.js,favicon.svg,resume.pdf,README.md} .
git status
git add index.html styles.css script.js favicon.svg resume.pdf README.md
git commit -m "Launch animated Data in Orbit portfolio"
git push origin main
```

If you do not have a checkout, clone first:

```bash
cd ~/Downloads
git clone https://github.com/Srimathinithya/portfolio.git
```

Keep the existing GitHub Pages configuration. The source files belong in the repository root. Your separate GitHub profile README is unrelated to this portfolio README.

## Editing

- `index.html`: personal information, metrics, experience, project content, and contact links.
- `styles.css`: palette, typography, responsive layouts, and animations.
- `script.js`: filters, dialogs, pipeline explanations, motion control, and canvas illustration.
- `resume.pdf`: supplied resume; replace with your latest PDF using the same filename.
- `favicon.svg`: site icon.

Google Fonts are optional; local system fonts act as fallback. No external JavaScript libraries are loaded by the portfolio.

## Validation

Verified in Chromium at 320, 375, 768, 1024, and 1440 pixel widths with no horizontal page overflow. Checked canvas initialization, all project filters, dialog opening/closing and case-study links, pipeline stages, mobile navigation, motion persistence, system reduced motion, and the no-JavaScript fallback. Desktop, mobile, project, case-study, and dialog screenshots were inspected. Automated interaction checks completed without JavaScript page errors.
