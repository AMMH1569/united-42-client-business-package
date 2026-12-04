# United 42 — Automated Backup Plan (proposal only)

## Recommended approach: Google Drive backup (lowest cost, most reliable)

A scheduled job runs inside the backend, exports your business data as files, and uploads them to **your own Google Drive account** in a folder like `United42-Backups/2026-09-03/`.

Why Google Drive: you already get 15 GB free, it is a separate company from Lovable Cloud, files are visible and downloadable by you at any time, and no paid account or server is required. (Alternatives considered: Amazon S3 — more reliable at scale but requires a paid AWS account and setup; GitHub — good for code, poor for customer data and payment images; email-only exports — size limits and no history.)

## What gets backed up

| Data                                                                                                             | Format                                                          | Notes                                                             |
| ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------- |
| Orders, order items, payments, customers/profiles, receipts + receipt items, order receipts, products, inventory | One CSV per table + one combined JSON snapshot                  | Full table dumps, not just changes                                |
| `payment-proofs` storage files                                                                                   | Original image/PDF files, kept in a `payment-proofs/` subfolder | Only new files since the last run are uploaded, to keep runs fast |

Database data and Storage files are backed up **separately** — different files, different folders — so a failure in one does not block the other.

## Answers to your questions

- **Where files are stored:** your Google Drive, in dated folders you own.
- **Independent of Lovable Cloud:** yes. If this project or its database were deleted, the Drive copies remain untouched and downloadable.
- **Frequency:** daily at a fixed time (default 02:00 Myanmar time). Old backups older than 30 days are deleted automatically to save space; that retention is configurable.
- **Restore:** download the CSV/JSON for the affected table and re-import it into the database (I can run the import for you). Payment proof images are restored by re-uploading the files from Drive into the storage bucket. Restoring is a manual, reviewed step on purpose — automatic restore risks overwriting good data.
- **External services / paid accounts:** requires only a Google account. No paid account, no credit card.
- **Ongoing cost:** $0 while backups fit in free Drive space (your data volume is tiny; images dominate — expect well under 1 GB for a long time).
- **Lovable credits to implement:** small — roughly a single focused build session (backup endpoint, uploader, schedule, admin status panel, one test run). No ongoing credit cost for the scheduled runs themselves.
- **Do jobs keep running afterwards:** yes. The schedule lives in the database scheduler and keeps running on its own, without me, without the editor being open, and whether or not anyone visits the site.
- **If a backup fails:** the run is recorded as failed with the error message in a `backup_runs` table, an alert email goes to your admin address, and the next day's run retries automatically. Failures never touch or modify live data — the job only reads.

## What I would build (technical)

- `backup_runs` table: timestamp, status, row counts, files written, error text (admin-read only).
- Public cron endpoint `src/routes/api/public/backup.ts`, protected by a secret header, that exports tables, exports new storage files, and uploads to Drive through the Google Drive connector.
- `pg_cron` daily schedule calling that endpoint.
- A small **Backups** panel in the admin dashboard: last run time, status, file list link, and a "Run backup now" button.
- Failure email through the existing Resend setup.

No changes to storefront, checkout, admin flows, pricing, or existing tables.

## What I need from you to proceed

1. Approval of this plan.
2. Authorizing the Google Drive connection when I show the connect card.
3. The email address that should receive failure alerts.
