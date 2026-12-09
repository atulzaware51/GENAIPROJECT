# SkillGap AI — Safe Publication Audit

**Review date:** 2026-12-09  
**Scope:** Local source, repository boundary, secret-file handling, and public-showcase readiness.  
**Verdict:** **Do not publish from the current Git root.** The application has useful safeguards, but the repository boundary and user-data handling need attention before a public launch.

This is a source-based publication-readiness review, not a penetration test, dependency vulnerability scan, legal review, or certification of a deployed service.

## Findings

### Blocker — Git root includes the user profile, not just this project

`git rev-parse --show-toplevel` resolves to the parent user-profile directory rather than `genaiproject`. A status check from that root showed unrelated profile contents. Running `git add .`, committing, or pushing from there could expose personal files unrelated to this app.

**Required before publishing:** Create or clone a dedicated repository and verify that `git rev-parse --show-toplevel` returns that repository directory. Stage only the intended project files. Do not push from the current parent Git root.

### High — Resume and job data are sensitive and leave the app

The interview flow sends extracted resume text, the candidate description, and the job description to Google Gemini. The extracted resume text and descriptions are stored in MongoDB for later report/PDF generation. The current API routes do not provide a user-facing report/account deletion endpoint.

**Before inviting public users:** Use synthetic data for demos; add clear consent and privacy/retention information; define deletion and backup-retention procedures; review the AI provider's applicable data-handling terms. Never publish real resumes, database exports, or screenshots containing personal information.

### Medium — No project-root ignore file or explicit repository license

The `backend/` and `frontend/` folders have ignore rules covering their local `.env` files and generated dependencies/build output. No project-root `.gitignore` or `LICENSE` file was found. The backend package metadata says `ISC`, but that alone is not a complete license file for a public repository.

**Before publishing:** Add root-level ignore rules for local environment files, dependencies, build output, logs, and generated data. Add a license only after deciding what reuse rights you intend to grant and checking that your assets/dependencies are compatible.

### Medium — Public demo needs operational limits and privacy messaging

The backend uses process-local rate limiting. Its own documentation correctly notes that a shared store is needed before scaling to multiple API instances. A public demo also needs usage/cost monitoring and a clear statement about resume processing.

**Before deployment:** Keep credentials server-side, set exact HTTPS production origins, cap AI usage, monitor provider/database spend, and test the deployed cookie and upload flows using synthetic accounts.

## Positive controls observed

- `backend/.env` exists locally, is ignored by `backend/.gitignore`, and was not found in the current Git index or local history. Secret values were not inspected. This does not verify any remote repository or other historical copy.
- Passwords are bcrypt-hashed; authentication uses an HTTP-only JWT cookie, and report queries are scoped to the signed-in user.
- Uploads are size-limited, checked for PDF MIME type and signature, and held in memory rather than saved as uploaded files.
- Authentication and AI generation have rate limits; AI output is schema-validated; generated HTML is sanitized before PDF creation.
- Production startup requires exact HTTPS frontend origins. The frontend environment variable is documented as public build configuration, not a place for secrets.
- Backend security tests passed **7/7** during this review session. Frontend lint/build had passed in the preceding UI change; frontend behavior tests were not found.

## Safe GitHub publishing checklist

1. Create a new GitHub repository and clone it into a dedicated folder. Copy only the application source and intended documentation into that clone; do not copy `.git`, `.env`, `node_modules`, build output, database exports, or personal files.
2. From the new clone, verify `git rev-parse --show-toplevel` points to that exact folder. Never stage or push from the current parent user-profile directory.
3. Confirm local `.env` files are ignored, and inspect `git status --short` plus `git diff --cached --name-only` before every commit. Stage explicit project folders rather than using `git add .` until the repository boundary is confirmed.
4. Run a local secret scan and enable GitHub secret scanning/push protection where available. If a key was ever committed or shared, rotate it; deleting the file alone does not revoke a credential.
5. Run `backend`: `npm test`. Run `frontend`: `npm run lint` and `npm run build`.
6. Update the README with a synthetic-data demo, screenshots/GIF, setup steps, architecture, limitations, and data-handling notes. Do not use real candidate information in the demo.

## Resume and portfolio examples

Use these as drafts, and adjust them to match your actual contribution. Avoid claiming performance gains or security certification unless you have measured and verified them.

- **SkillGap AI — Full-stack project:** Built a React, Express, and MongoDB application that uses Google Gemini to turn a candidate resume and target job description into interview questions, skill-gap insights, and a preparation plan.
- Implemented account authentication, user-scoped report access, rate-limited AI generation, bounded PDF uploads, schema-validated responses, and sanitized PDF export.

On the resume, label it as a personal/academic project if applicable. Link to GitHub only after the repository-root check and secret review; link to a live demo only after privacy, deletion, and usage limits are ready. A short walkthrough using fictional resume/job data is a good portfolio demo.

## Review limitations

This review did not inspect a GitHub remote, scan all historical repositories, run a dependency vulnerability scanner, or test a production deployment. Re-run the publication checks against the dedicated clone and its actual remote before making it public.
