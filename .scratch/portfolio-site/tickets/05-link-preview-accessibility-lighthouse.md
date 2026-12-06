# 05: Link preview, accessibility and Lighthouse 90+

Parent: `.scratch/portfolio-site/spec.md`

**What to build:** The finished page is ready to share and passes the quality bar. When the link is pasted into LinkedIn or Slack it shows a proper title, description and preview image. A keyboard or screen-reader **Visitor** can use everything, motion respects the reduced-motion setting, the layout works at phone width, and the page scores 90+ on Lighthouse.

**Blocked by:** 02 (About, Skills, Experience and Contact), 03 (Projects from a data file), 04 (Light/dark theme)

**Status:** ready-for-agent

- [ ] Page title, meta description, Open Graph and Twitter card tags are present
- [ ] A 1200×630 preview image and a favicon are in the site folder
- [ ] Visible focus styles on all links and buttons; a skip-to-content link
- [ ] Headings are in logical order and every interactive element has an accessible name
- [ ] All motion is disabled under the reduced-motion preference
- [ ] No horizontal scroll at 375px width
- [ ] The page makes no requests to other hosts (asserted by a test)
- [ ] Keyboard Tab reaches the skip link, nav, theme toggle and **Hero** buttons (asserted by a test)
- [ ] Lighthouse scores 90+ for Performance, Accessibility, Best Practices and SEO against the local page
