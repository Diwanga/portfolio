# 06: Deploy script with dry run

Parent: `.scratch/portfolio-site/spec.md`

**What to build:** The owner publishes the site with one command. It uploads only the site folder to the S3 bucket (removing files deleted locally), sets cache times per file type (short for HTML and the **Project** data, longer for CSS, JS and images), then refreshes CloudFront so changes are live. A dry-run mode lists what would change without touching anything. The command refuses to run when the bucket name or CloudFront distribution ID is missing. It uses the existing AWS CLI default profile.

**Blocked by:** 01 (Site folder, Hero shell and test harness)

**Status:** ready-for-agent

- [ ] One command deploys; bucket name and distribution ID come from settings at the top of the script or environment variables
- [ ] Only the site folder is synced; files deleted locally are deleted from the bucket
- [ ] HTML and the **Project** data get short cache times; CSS, JS and images get long ones
- [ ] A CloudFront invalidation runs after a real deploy, not after a dry run
- [ ] Dry-run mode lists what would change and makes no changes
- [ ] Missing bucket name or distribution ID → clear error, non-zero exit, nothing uploaded
- [ ] A test runs the dry run with a fake bucket name (no AWS changes) and asserts only site-folder files are listed, never notes, glossary, specs, skills, docs or test tooling
- [ ] A test asserts the script refuses to run with missing settings
