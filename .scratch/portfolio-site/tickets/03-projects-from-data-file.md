# 03: Projects Section rendered from a data file

Parent: `.scratch/portfolio-site/spec.md`

**What to build:** The Projects **Section** is driven by one JSON data file in the site folder, so the owner adds a **Project** by editing data, not markup. With an empty list a **Visitor** sees "Projects coming soon"; the same message shows if JavaScript is off or the data fails to load, so the **Section** is never blank. Each **Project** card shows title, one-line summary, problem → what was built → **Result**, tech-stack tags, and only the optional links (GitHub, demo, video) and image it actually has.

**Blocked by:** 01 (Site folder, Hero shell and test harness)

**Status:** ready-for-agent

- [ ] The data file ships as an empty list
- [ ] Empty list → "Projects coming soon" is shown
- [ ] JavaScript disabled or data load failure → "Projects coming soon" is shown
- [ ] A **Project** entry has: title, summary, problem, built, result, stack tags; optional GitHub/demo/video links; optional image with alt text
- [ ] A card renders only the optional links and image that exist, with no empty placeholders
- [ ] Data text is rendered as text (not injected as HTML)
- [ ] Tests cover: empty list, one fully populated **Project**, and one with only required fields (using test fixtures, not the shipped data file)
