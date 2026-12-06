# 01: Site folder, Hero shell and test harness

Parent: `.scratch/portfolio-site/spec.md`

**What to build:** The site gets its own folder that holds only what will be served; the existing empty page moves into it. A **Visitor** opening the page sees a working **Hero** (placeholder name, one-line title, 2–3 sentence intro, "Download CV" and "Contact me" buttons, and an initials avatar in a teal circle), a sticky top navigation with links for all six **Sections**, and a footer. A dev-only browser test suite (Playwright), kept outside the site folder, serves the site folder locally and proves the **Hero** renders. This is the foundation every other ticket builds on.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] All served files live in one dedicated site folder; the project root holds no served page
- [ ] Notes, glossary, specs, skills, docs and test tooling are outside the site folder
- [ ] The page is plain HTML with one stylesheet and one script, no framework or build step
- [ ] The **Hero** shows a `[Your Name]`-style placeholder name, a one-line title, a short intro, "Download CV" and "Contact me" buttons, and an initials avatar
- [ ] Every personal detail is a square-bracket placeholder findable by one search
- [ ] A sticky nav lists Hero/About/Skills/Projects/Experience/Contact; a footer exists
- [ ] The page uses the system font stack and makes no requests to other hosts
- [ ] One command runs the browser tests against a local server of the site folder
- [ ] A passing test asserts the **Hero** name, title and both buttons are visible
