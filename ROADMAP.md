# Roadmap

## v1 (launch) — shipped state

- App makes **no runtime network requests** to any third party: the GitHub
  star-count lookup from the original repo has been removed. The header/tile
  GitHub button is now a static link to `https://github.com/haohk/life-in-the-uk-test`.
- All canonical / og: / sitemap / robots / llms URLs repointed to
  `https://haohao.hk/life-in-the-uk-test/`.
- Offline: works after one online visit. The service worker **precaches** the
  shell + question pool at install and is otherwise network-first for the rest
  (see `app/sw.js`); the `?v=` stamp rotates the cache on every deploy.
- Attribution to the original author kept in README *Credits*.

## v2 ideas

### ♥ Like counter (placeholder tile ships in v1, inert)

Goal: a simple one-click "I liked this app" that **does not require the user to
have any account**, and whose results land in a file we can read or a
notification we get.

Candidates considered (as of 2026-12):

| Option | Notes | Verdict |
| --- | --- | --- |
| **Own VPS API endpoint** | haohk already runs a VPS with an API endpoint. Tiny handler (e.g. POST /like) → count appended to a file + notify (mail/webhook). Zero third parties, zero accounts, full control, works for any user anywhere | ✅ **Preferred — decided 2026-12-29** |
| GitHub stars / reactions | Needs a GitHub account; measures devs, not learners | Skip as the user-facing like |
| Cloudflare Workers + KV | ~30 lines, free tier, own endpoint | Fallback if VPS is ever retired |
| LeanCloud (CN BaaS) | **Announced shutdown 2026-01**: no new signups, service ends 2027-01 | ❌ Dead |
| 不蒜子 Busuanzi (CN) | PV counter only, flaky (502s), no notifications | ❌ Wrong shape |
| 金数据 Jinshuju (CN) | One-field form, WeChat/email ping, CSV export | Fallback if self-hosting becomes a chore |
| 腾讯云开发 CloudBase (CN) | Needs real-name verification | ❌ Overkill |

v2 shape: explicit tap on the ♡ (header or tile — cosmetics, decide then) → one
POST to the VPS endpoint → server increments a counter file and sends a
notification. App stays offline-first: if the POST fails, fail silently, maybe
queue one retry in localStorage. Do not fire on load.

Privacy note: keep the payload empty (no answers, no progress, no fingerprint);
the server still sees an IP, so state that in a one-line privacy note when the
feature ships.

### Other v2 candidates

- GoatCounter / Cloudflare Web Analytics (cookie-less, GDPR-friendly) if we ever
  want usage numbers without a button.
- Precache list in the service worker so a *never-loaded* installed app can open
  cold-offline (needs a small build step to enumerate assets).
- Re-add a star badge for the repo, pointed at haohk's own repo, if it starts
  collecting stars.
