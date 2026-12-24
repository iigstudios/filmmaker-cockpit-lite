# Filmmaker Cockpit (Lite)

**The Executive Control Panel for AI filmmakers.**

One page that runs your studio like a cockpit: every system you operate, what changed since yesterday, what it is costing you, and the short list of decisions only you can make, kept current by your own AI agent.

This repository is the free lite edition. It contains the open snapshot contract and a working demo shell, so you can see exactly how the Cockpit thinks before you spend anything.

## The problem

If you make films or series with AI tools, you are not running one system. You are running a dozen: a streaming or sales site, an outreach funnel, episodes in production, social channels, a newsletter list, ad accounts, and the money. Every one of them lives in a different tab, and the only place they all come together is your own head.

That makes you the bottleneck, the clicker, and the memory for your whole business. The limit on your studio becomes your own recollection of all the moving pieces.

## What the Cockpit is

Filmmaker Cockpit replaces your head as the integration point. Each system you run reports into one page as a small, honest snapshot: a handful of key metrics, how they moved since the last snapshot, what the system costs, what is in flight, what could go wrong, and what is waiting on you. The decisions waiting on you from every system gather at the top of the page, so one glance tells you what needs you and what is fine without you.

The rules are the product: snapshots append and never overwrite, stale data is flagged as stale instead of quietly refreshed, and no number appears without a source and a time. Your own AI agent keeps the panel fed from your own accounts; nothing phones home, and your data never leaves your own setup.

## What is in this free lite repo

| File | What it is |
| --- | --- |
| `snapshot-contract.md` | The contract every system reports in: one JSON shape per system, plus the approvals strip and North Star shapes. |
| `snapshot.schema.json` | The same contract as a JSON Schema (draft 2020-12) your agent can validate snapshots against. |
| `shell/` | A working demo of the page skeleton: headline stats, approvals strip with check-off, one card per system, stale flags, North Star section. Open `shell/index.html` in a browser; it runs entirely on placeholder data for a fictional studio. |
| `NOTES.md` | Terms for this lite edition, in plain language. |

Open the demo first. Check items off in the approvals strip, restore them from the Archive view, and look at the Ads card to see a stale flag doing its job. Every name and number in the demo is invented.

## What the paid package adds

The lite edition shows you the shape. The full Filmmaker Cockpit package gives your agent the assignment to build yours:

- **The implementation brief**: a step by step brief written for your AI agent. It inventories your systems, stands the panel up, wires one feeder end to end at a time, sets the refresh cadence, and holds the line on approvals and honest labels.
- **Four worked feeder patterns**: a web-app metrics endpoint, a social scheduler API, an outreach state file, and production lane notes; the four shapes most studios need, worked out so your agent is not inventing them.
- **The operating rules in full**: the discipline that keeps the panel trustworthy over months, not just on day one.

## Prices

- **Starter: $79.** The full package as described above.
- **Studio: $149.** Everything in Starter, plus the advanced feeder pack and priority answers on setup questions.

## Where to buy

The full package is sold on the [Film Tools page](https://iigstudios.com/film-tools). That page also carries a short demo video showing a real Cockpit in daily use.

Filmmaker Cockpit is built and used by IIG Studios, the independent studio behind the vertical micro-drama CONSEQUENCES, streaming free with sign-in at [watch.iigstudios.com](https://watch.iigstudios.com). The Cockpit exists because running that series demanded it.
