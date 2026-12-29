# Roadmap

## v1 (launch) — shipped state

- App makes **no runtime network requests** to any third party: the GitHub
  star-count lookup from the original repo has been removed. The header/tile
  GitHub button is now a static link to `https://github.com/haohk/life-in-the-uk-test`.
- All canonical / og: / sitemap / robots / llms URLs repointed to
  `https://haohk.github.io/life-in-the-uk-test/`.
- Offline: works after at least one online load (service worker is network-first,
  nothing precached — by design, see `app/sw.js`).
- Attribution to the original author kept in README *Credits*.

## v2 ideas

### ♥ Like counter (placeholder tile ships in v1, inert)

Goal: a simple one-click "I liked this app" that **does not require the user to
have any account**, and whose results land in a file we can read or a
notification we get.

Candidates considered (as of 2026-12):

| Option | Notes | Verdict |
| --- | --- | --- |
| GitHub stars / reactions | Needs a GitHub account; measures devs, not learners | Skip as the user-facing like |
| Cloudflare Workers + KV | ~30 lines, free tier, own endpoint | Works, but western; kept as fallback |
| LeanCloud (CN BaaS) | **Announced shutdown 2026-01**: no new signups, service ends 2027-01 | ❌ Dead |
| 不蒜子 Busuanzi (CN) | PV counter only, flaky (502s), no notifications, no real-name option for likes | ❌ Wrong shape |
| 金数据 Jinshuju (CN) | One-field form, no user account needed, WeChat/email ping per submission, CSV/Excel export = "a file somewhere". Generous free tier | ✅ Preferred |
| 腾讯云开发 CloudBase (CN) | Chinese Firebase-style; ~30-line cloud function + DB count; needs real-name verification | ✅ More control, more setup |

Decision for v2: prototype with **金数据** (form-as-endpoint), revisit CloudBase
if volume grows. Tuck the call behind an explicit tap on the ♡ tile so the app
stays offline-first; do not fire on load.

Privacy note: users are UK-based, so any counter collects at least IP-ish data
under UK GDPR — keep the payload empty (no answers, no progress, no fingerprint).

### Other v2 candidates

- GoatCounter / Cloudflare Web Analytics (cookie-less, GDPR-friendly) if we ever
  want usage numbers without a button.
- Precache list in the service worker so a *never-loaded* installed app can open
  cold-offline (needs a small build step to enumerate assets).
- Re-add a star badge for the repo, pointed at haohk's own repo, if it starts
  collecting stars.
