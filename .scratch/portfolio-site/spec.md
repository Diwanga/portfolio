# Spec: AI Engineer Portfolio Site (v1)

Status: ready-for-agent

## Problem Statement

The owner is an applied LLM / GenAI engineer who wants to be hired, mainly by a **Recruiter** for a full-time AI engineering role and secondarily by a **Client** for freelance work. Today there is nothing to send them: the project folder holds only an empty page. The owner has no **Projects** to show yet, no domain, and no photo, but needs something credible, fast and professional to link from a CV, LinkedIn or a job application now, and a structure that **Projects** can be added to later without a rebuild.

## Solution

A single-page portfolio, hosted on AWS (a private S3 bucket behind CloudFront with HTTPS), that a **Visitor** can scan in under a minute on a phone or desktop. It opens with a **Hero** (name, one-line title, short intro, "Download CV" and "Contact me"), then About, Skills, Projects ("coming soon" until the first **Project** is added), Experience (a timeline of **Roles**, each with **Results**) and Contact (links only). It has a dark, technical look with a teal accent, a light/dark toggle that starts from the visitor's system setting, and a link preview for LinkedIn and Slack. Personal details start as clearly marked placeholders. One command publishes the site.

## User Stories

### Recruiter scanning the site

1. As a **Recruiter**, I want to see the owner's name and one-line title the moment the page loads, so that I know within seconds whether they match the role.
2. As a **Recruiter**, I want a short 2–3 sentence intro in the **Hero**, so that I understand the owner's focus (applied LLM / GenAI) without scrolling.
3. As a **Recruiter**, I want a "Download CV" button in the **Hero**, so that I can attach the CV to a candidate record immediately.
4. As a **Recruiter**, I want a "Contact me" button in the **Hero**, so that I can reach out without hunting for an email.
5. As a **Recruiter**, I want an About **Section**, so that I learn what kind of AI engineering the owner does and what they're looking for.
6. As a **Recruiter**, I want skills grouped by area (LLMs and agents, RAG and data, Evaluation and safety, Engineering, Cloud and MLOps), so that I can match them against a job description at a glance.
7. As a **Recruiter**, I want skills shown as plain tags with no percentage bars, so that I'm not asked to trust self-rated numbers.
8. As a **Recruiter**, I want an Experience timeline of **Roles** with company, dates and 2–3 **Results** each, so that I can judge seniority and impact.
9. As a **Recruiter**, I want **Results** stated with numbers where possible, so that I can compare candidates on evidence.
10. As a **Recruiter**, I want a Contact **Section** with email, LinkedIn, GitHub and the CV, so that I can pick my preferred channel.
11. As a **Recruiter**, I want the page to work well on my phone, so that I can review it between meetings.
12. As a **Recruiter**, I want the page to load almost instantly, so that I don't give up on a slow link.
13. As a **Recruiter**, I want a navigation bar that jumps to each **Section**, so that I can go straight to Experience or Projects.
14. As a **Recruiter**, I want the link to show a proper title, description and preview image when shared in LinkedIn or Slack, so that it looks credible when forwarded to a hiring manager.
15. As a **Recruiter**, I want the site served over HTTPS without browser warnings, so that I trust it.

### Client

16. As a **Client**, I want a clear way to contact the owner about freelance work, so that I can start a conversation.
17. As a **Client**, I want to see which tools and platforms the owner works with, so that I know they can work in my stack.

### Projects (now and later)

18. As a **Visitor**, I want the Projects **Section** to say "Projects coming soon" while there are none, so that the page doesn't look broken or empty.
19. As a **Visitor**, I want each **Project** to show a title and a one-line summary, so that I can decide which to read.
20. As a **Visitor**, I want each **Project** to show the problem, what was built and the **Result**, so that I understand the value, not just the tech.
21. As a **Visitor**, I want each **Project** to show its tech stack as tags, so that I can see the tools involved.
22. As a **Visitor**, I want optional links on each **Project** (GitHub, live demo, video), so that I can verify the work myself.
23. As a **Visitor**, I want an optional image or diagram on each **Project**, so that I can grasp the architecture quickly.
24. As the owner, I want to add a **Project** by editing one data file, so that I don't have to touch page markup.
25. As the owner, I want a **Project** with missing optional fields (no image, no demo link) to still display cleanly, so that I can publish early work.

### Look, feel and accessibility

26. As a **Visitor**, I want the site to open in light or dark mode matching my system setting, so that it's comfortable to read.
27. As a **Visitor**, I want a toggle to switch themes, so that I can override the default.
28. As a returning **Visitor**, I want my theme choice remembered, so that I don't switch it every visit.
29. As a **Visitor** using a keyboard, I want to reach every link and button with Tab and see where focus is, so that I can use the site without a mouse.
30. As a **Visitor** using a screen reader, I want meaningful headings, labels and link text, so that I can navigate the page.
31. As a **Visitor** who prefers reduced motion, I want animations turned off, so that the page doesn't make me uncomfortable.
32. As a **Visitor**, I want enough contrast between text and background in both themes, so that I can read everything.
33. As a **Visitor**, I want initials in a teal circle where a photo would go, so that the **Hero** looks finished without a headshot.

### Owner maintaining and deploying

34. As the owner, I want every personal detail to be an obvious placeholder (like `[Your Name]`), so that I can find and replace them all before launch.
35. As the owner, I want to publish the site with one command, so that updating it is effortless.
36. As the owner, I want the publish step to upload only site files, so that my notes, skills and specs never become public.
37. As the owner, I want the publish step to refresh CloudFront, so that changes are live straight away.
38. As the owner, I want to preview what would be uploaded before uploading, so that I can catch mistakes.
39. As the owner, I want no tracking scripts or cookies on the site, so that I need no cookie banner and visitors' privacy is respected.
40. As the owner, I want to add my own domain later without rebuilding the site, so that I can launch now on the CloudFront address.
41. As the owner, I want an automated check that the page still works after each change, so that I don't break it while adding **Projects**.

## Implementation Decisions

- **No framework, no build step.** Plain HTML, one stylesheet and one small script. What's in the site folder is exactly what's served. Accepted exception: a tiny inline script in `<head>` that applies the saved or system theme before first paint, so there's no flash of the wrong theme; it can't live in the deferred script without reintroducing the flash.
- **Site files live in their own folder** (separate from the project root), so the deploy uploads that one folder and nothing else. The current empty root page moves there. Notes, glossary, specs, skills and test tooling stay outside it.
- **One page, six Sections** in this order: **Hero**, About, Skills, Projects, Experience, Contact, with a sticky top navigation that links to each and a footer.
- **Projects come from a data file.** A JSON list of **Projects** sits in the site folder and the script renders it into the Projects **Section**. Each entry: title, summary, problem, built, result, stack (list of tags), optional links (GitHub, demo, video) and an optional image with alt text. An empty list renders "Projects coming soon". If the script fails or JavaScript is off, the "coming soon" message is what shows, so the **Section** is never blank.
- **Everything else is static markup**: Hero, About, Skills, Experience and Contact are written directly in the page so they're visible without JavaScript and to link-preview crawlers.
- **Placeholders** use square brackets, e.g. `[Your Name]`, `[you@example.com]`, `[LinkedIn URL]`, so a single search finds them all. The CV button points at a placeholder PDF path in the site folder.
- **Skills** are five labelled groups of tags (LLMs and agents; RAG and data; Evaluation and safety; Engineering; Cloud and MLOps), seeded with the agreed list. No ratings.
- **Experience** is a vertical timeline of **Roles**: title, company, dates, 2–3 **Result** bullets. Seeded with one or two placeholder **Roles**.
- **Theme**: dark is the primary design, teal accent `#2dd4bf`, a monospace font for small labels only. Colours are defined once as design tokens with a light-theme set. Initial theme follows the system setting; the toggle overrides it and the choice is remembered in browser storage (failing silently if storage is unavailable). The theme is applied before first paint to avoid a flash.
- **Fonts**: system font stack, so no external font requests; this protects the speed target.
- **Avatar**: the owner's initials in a teal circle, built in markup/CSS, no image.
- **Motion**: minimal (hover states, a subtle fade-in at most), all disabled under the reduced-motion preference.
- **Link preview**: page title, meta description, Open Graph and Twitter card tags, and a 1200×630 preview image in the site folder; a favicon.
- **No third-party requests at all**: no analytics, fonts, CDNs or embeds.
- **Hosting**: a private S3 bucket in us-east-1, readable only by CloudFront (origin access control), CloudFront serving HTTPS on its default address with index.html as the root object. A custom domain (ideally via Route 53, with an ACM certificate in us-east-1) is added later as a CloudFront setting with no site changes.
- **Deploy script**: one command that syncs the site folder to the bucket (deleting removed files), sets sensible caching (short for HTML and the project data, longer for images, CSS and JS), then creates a CloudFront invalidation. It reads the bucket name and distribution ID from settings at the top of the script or environment variables, supports a dry-run mode that only lists what would change, and refuses to run if those settings are missing. It uses the owner's existing AWS CLI default profile.
- **Creating the AWS resources** (bucket, CloudFront distribution, access policy) is a separate, owner-confirmed step because it creates billable resources in the owner's account.

## Testing Decisions

- **Good tests check what a Visitor or the owner sees, never how it's built.** They load the page as a browser would and assert on visible text, roles, links and layout, not on class names or internal structure. They should survive a full restyle.
- **Seam 1 — the served page in a real browser.** A small automated browser test suite (Playwright, installed as a dev-only tool outside the site folder) serves the site folder locally and checks:
  - all six **Sections** exist with headings, and nav links scroll to them;
  - the **Hero** shows a name, title, "Download CV" and "Contact me";
  - Projects shows "Projects coming soon" when the data file is empty, and renders a **Project** card with title, summary, problem/built/result, tags and only the links it has, when given a sample entry; a **Project** with no image or links still renders;
  - the theme starts from the system preference, the toggle flips it, and the choice survives a reload;
  - at phone width (375px) there's no horizontal scroll;
  - every link has an href and no internal anchor is broken; the page makes no requests to other hosts;
  - the link-preview meta tags are present;
  - keyboard Tab reaches the toggle, nav and buttons with visible focus.
  - A Lighthouse run against the local page scores 90+ in Performance, Accessibility, Best Practices and SEO.
- **Seam 2 — the deploy script's dry run.** A test runs the deploy in dry-run mode against a fake bucket name (no AWS changes) and asserts that only site-folder files are listed and that nothing from the notes, glossary, specs, skills, docs or test tooling appears. It also checks the script refuses to run with missing settings.
- **Prior art**: none yet; this is the first code in the repo. These two suites become the pattern for later work (e.g. each new **Project** is covered by the existing Projects tests).

## Out of Scope

- Real personal content (name, bio, **Roles**, CV PDF, links): placeholders only; the owner supplies them.
- Any actual **Projects**: added later, one at a time.
- Buying or connecting a custom domain.
- Creating the S3 bucket and CloudFront distribution (a separate, confirmed step; may use `/wizard`).
- Contact form or any backend.
- Analytics or visitor tracking.
- Blog, multi-page project write-ups, CMS, or a framework migration.
- CI/CD (e.g. GitHub Actions); the folder isn't a git repo yet.
- A profile photo.

## Further Notes

- Glossary terms used here (**Visitor**, **Recruiter**, **Client**, **Section**, **Hero**, **Project**, **Result**, **Role**) are defined in `GLOSSARY.md`.
- No ADRs were written: every decision here is cheap to reverse.
- The owner's machine already has Node v22 and a configured AWS CLI (default profile, us-east-1).
- Before launch: replace every `[...]` placeholder, add the CV PDF and preview image, then deploy.
