# 02: About, Skills, Experience and Contact Sections

Parent: `.scratch/portfolio-site/spec.md`

**What to build:** A **Recruiter** can scroll (or jump via the nav) through the four fixed **Sections**: About (who the owner is and what they're looking for), Skills (five labelled groups of tags: LLMs and agents; RAG and data; Evaluation and safety; Engineering; Cloud and MLOps), Experience (a vertical timeline of **Roles**, each with title, company, dates and 2–3 **Results**), and Contact (email, LinkedIn, GitHub and CV links). All content is static markup with placeholders, visible without JavaScript.

**Blocked by:** 01 (Site folder, Hero shell and test harness)

**Status:** ready-for-agent

- [ ] About **Section** with a heading and placeholder bio
- [ ] Skills **Section** shows the five agreed groups as tags, with no ratings or percentage bars
- [ ] Experience **Section** shows one or two placeholder **Roles**, each with title, company, dates and 2–3 **Result** bullets
- [ ] Contact **Section** links to placeholder email (mailto), LinkedIn, GitHub and the CV PDF path
- [ ] "Contact me" in the **Hero** jumps to Contact; "Download CV" points at the CV path
- [ ] Each nav link scrolls to its **Section**
- [ ] Tests assert each **Section** has its heading and content, every link has an href, and no internal anchor is broken
