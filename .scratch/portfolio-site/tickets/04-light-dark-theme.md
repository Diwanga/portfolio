# 04: Light/dark theme with toggle

Parent: `.scratch/portfolio-site/spec.md`

**What to build:** The site has a dark, technical primary look with a teal accent (`#2dd4bf`) and a matching light theme. A **Visitor**'s first visit opens in the theme their system prefers, with no flash of the wrong theme; a toggle in the nav switches it, and the choice is remembered on later visits. If browser storage is unavailable the toggle still works for the visit.

**Blocked by:** 01 (Site folder, Hero shell and test harness)

**Status:** ready-for-agent

- [ ] Colours are defined once as tokens, with a dark set and a light set
- [ ] Teal accent `#2dd4bf` in dark; a contrast-safe teal in light
- [ ] Initial theme follows the system preference, applied before first paint
- [ ] The toggle is a labelled button reachable by keyboard and announces its state
- [ ] The choice persists across reloads; storage errors are ignored safely
- [ ] Monospace font used only for small labels
- [ ] Tests cover: system dark → dark, system light → light, toggle flips theme, choice survives reload
