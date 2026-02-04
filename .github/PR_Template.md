## Description

Fixes the Next.js “sync dynamic APIs” runtime error for the universities details API route by awaiting the dynamic route params before accessing `params.id`.

### What's Included

- [x] Update `/api/universities/[id]` route handlers to unwrap `params` via `await`
- [x] Keep consistent validation and error responses for invalid/missing IDs
- [ ] (Optional) Add/adjust API tests for the `[id]` route

## Related Issues / Tickets

- Closes: N/A
- Related: N/A

## Checklist

- [x] Code follows project structure and style guidelines
- [x] Functionality tested locally (`next build`)
- [x] Includes error handling and edge case coverage (invalid id, not found)
- [x] No console errors or warnings related to route params
- [ ] PR reviewed by at least one other team member

## Changes Made

- Update `GET`/`PUT`/`DELETE` handlers in `/api/universities/[id]` to treat `params` as a Promise and unwrap it using `await` before reading `id`.
- Minor cleanup: unused `request` parameter renamed to `_request` where applicable.

## Notes

On Windows PowerShell, `npm` may fail with “running scripts is disabled”. If that happens, use `npm.cmd` (or adjust your PowerShell execution policy).

## How to Test

1. Install dependencies: `npm install` (or `npm.cmd install` on PowerShell)
2. Run a production build: `npm.cmd run build`
3. (Optional) Run the dev server: `npm.cmd run dev`
4. Hit the endpoint:
	- `GET /api/universities/1` should return a university (or 404 if missing)
	- `GET /api/universities/abc` should return 400 with “Invalid ID”
