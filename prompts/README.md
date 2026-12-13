# AI prompts for Gather

This file collects reusable prompt examples based on the tasks used while building and reviewing Gather. They are curated prompt summaries, **not** verbatim or complete conversation exports.

## Project functionality audit

> Act as a senior QA engineer and full-stack reviewer. Inspect the Event Ticket Booking System’s backend, frontend, database schema, API integration, authentication, tests, documentation, and Git state. Test requirements where safe, distinguish verified, partial, missing, and untested behavior, and provide evidence with file references. Do not modify application code during the audit.

## Timezone-safe event editing

> Fix the event edit form so opening and saving an unchanged event preserves the exact original UTC timestamp. Add regression tests before changing implementation. Cover UTC and UTC+05:30, unchanged saves, and an intentional local-time change. Preserve validation and existing form behavior, then run the frontend tests, lint, and production build.

## Booking and password validation

> Use strict TDD to validate booking ticket quantities as positive JSON integers and enforce the registration password policy consistently. Cover booleans, strings, null, decimals, zero, negative values, and weak passwords. Verify invalid bookings do not change seats or create records. Run targeted tests, the backend suite, and the production build.

## Event search date boundaries

> Verify that date filters represent the selected local calendar day correctly. Test UTC and UTC+05:30 start and end boundaries, near-midnight events, and database round-trips. Preserve existing search behavior and run the relevant frontend and backend tests.

## Frontend UI/UX improvement

> Improve the existing React, TypeScript, and Tailwind event-booking UI without replacing working functionality or changing backend APIs. Preserve USER and ADMIN permissions, reuse existing services, improve accessibility and responsive behavior, and run tests, lint, and the production build.

## Submission readiness

> Audit the project against the original assignment. Review tests, database integrity, security, API/frontend integration, README and screenshots, AI usage documentation, Git history, and submission requirements. Preserve all existing worktree changes. Report exact evidence and blockers; do not commit without approval.

## Actual conversation exports

The examples above are not substitutes for the assignment’s required complete AI conversation exports. Export each relevant Copilot session using the actual VS Code/Copilot export feature, keep each export unedited, and add the resulting files to this folder. Do not reconstruct or label summaries as complete transcripts.
