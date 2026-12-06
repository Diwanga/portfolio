# 05: Link preview, accessibility and Lighthouse 90+

Parent: `.scratch/portfolio-site/spec.md`

**What to build:** The finished page is ready to share and passes the quality bar. When the link is pasted into LinkedIn or Slack it shows a proper title, description and preview image. A keyboard or screen-reader **Visitor** can use everything, motion respects the reduced-motion setting, the layout works at phone width, and the page scores 90+ on Lighthouse.

**Blocked by:** 02 (About, Skills, Experience and Contact), 03 (Projects from a data file), 04 (Light/dark theme)

**Status:** resolved

- [x] Page title, meta description, Open Graph and Twitter card tags are present
- [x] A 1200×630 preview image and a favicon are in the site folder
- [x] Visible focus styles on all links and buttons; a skip-to-content link
- [x] Headings are in logical order and every interactive element has an accessible name
- [x] All motion is disabled under the reduced-motion preference
- [x] No horizontal scroll at 375px width
- [x] The page makes no requests to other hosts (asserted by a test)
- [x] Keyboard Tab reaches the skip link, nav, theme toggle and **Hero** buttons (asserted by a test)
- [x] Lighthouse scores 90+ for Performance, Accessibility, Best Practices and SEO against the local page

## Comments

- Done on branch `ticket-05-link-preview-a11y`. Preview image and Apple touch icon are generated from the page by `npm run images` (re-run after replacing `[Your Name]`). Open Graph / Twitter URLs use a `[Site URL]` placeholder because link previews need absolute URLs; fill it in once the CloudFront address or domain is known. No `rel=canonical` until then, since an invalid one costs SEO score.
- Lighthouse is `npm run lighthouse` (mobile and desktop, fails below 90); it is not part of `npm test` because it takes ~30s. Last run: 100 in all four categories on both.
