# The Snapshot Contract

Every system in the cockpit reports in one shape. If a feeder produces
this shape, the page can render it, diff it, flag it stale, and roll its
waiting items into the approvals strip. The machine-readable version of
this contract is `snapshot.schema.json` (JSON Schema, draft 2020-12);
validate every snapshot against it before appending.

All timestamps are ISO 8601 strings. All text fields are plain text; keep
them short enough to read at a glance. Character limits below match the
schema.

## 1. System snapshot

One snapshot describes one system at one moment. Snapshots are
**append-only**: a refresh appends a new snapshot for the system; it never
edits or deletes an earlier one. The newest snapshot for a system is the
current one; the one before it is the basis for deltas.

| Field | Required | Shape | Meaning |
| --- | --- | --- | --- |
| `systemKey` | yes | string, kebab-case | Stable identifier for the system, e.g. `site`, `funnel`, `production`, `social`, `newsletter`, `ads`, `money`. Pick your own keys; never rename one once in use. |
| `label` | yes | string, max 80 | Human name shown on the card, e.g. "Streaming site". |
| `status` | yes | enum | One of `ok`, `active`, `waiting`, `attention`, `paused`, `blocked`, `flat`. A coarse health word; the detail lives in `statusLabel`. |
| `statusLabel` | yes | string, max 60 | One short line a human reads first, e.g. "12 live; next episode in edit". |
| `evidence` | no | enum or null | How real this system is: `Designed`, `Prototyped`, `Implemented and tested`, or `Unknown`. See section 5. |
| `takenAt` | yes | string, max 40 | When the numbers were actually read from the source, ISO 8601. Not when the snapshot was written; if those differ, `takenAt` is the read time. |
| `source` | yes | string, max 160 | Where the numbers came from, specific enough to re-check, e.g. "Site database read via metrics endpoint, Dec 23, 8:00 AM ET". |
| `metrics` | yes | array, 1 to 8 | The key numbers. See section 2. |
| `cost` | no | string, max 240, or null | What this system is costing: spend, caps, balances. Null when genuinely not applicable, not when unknown. |
| `queue` | no | string, max 240, or null | Work in flight: what is running, scheduled, or mid-step right now. (Named `queue` for historical reasons; read it as "in flight".) |
| `risk` | no | string, max 240, or null | The named risk: what could go wrong or is already going wrong. |
| `waiting` | yes | array, 0 to 8 | Items waiting on the owner. See section 3. Empty array when nothing waits; never omit the field. |
| `note` | no | string, max 600, or null | Free context: what changed materially since the last snapshot, caveats, anything the numbers alone would misstate. |

## 2. Metric

| Field | Required | Shape | Meaning |
| --- | --- | --- | --- |
| `label` | yes | string, max 60 | What the number is, e.g. "Episodes live". Labels are the join key for deltas: keep them stable across snapshots. |
| `value` | yes | string, max 40 | The number or state as displayed, e.g. "12", "0%", "$340". Values are strings so units and formatting survive. |
| `sub` | no | string, max 120 | The honest footnote: the window, the basis, the caveat, e.g. "Dec 20 audience read; no newer read in this run". |

**Deltas are computed, never stored.** The page compares the current
snapshot's metrics to the previous snapshot's, matching on `label`. A
metric whose label is new has no delta; a label that disappears is shown
as dropped. Because deltas are computed from history, history must never
be rewritten; that is why snapshots append and never overwrite.

## 3. Waiting item

One decision or action that only the owner can take.

| Field | Required | Shape | Meaning |
| --- | --- | --- | --- |
| `text` | yes | string, max 300 | The item itself, written as the decision or action, e.g. "Approve the Episode 13 quote before Friday's shoot window". |
| `due` | no | string `YYYY-MM-DD` or null | The date it comes due, when one exists. |
| `dueLabel` | no | string, max 60, or null | The due date as a human phrase, e.g. "Friday" or "Jan 18". |

**Item identity.** An item's key is derived from the item itself:
`waiting:<systemKey>:<normalized text>` where normalized text is the
`text` lowercased, trimmed, and collapsed to single spaces. Check-off
state (section 6) is stored against that key, never against a position
in a list, so state survives reordering and re-rendering.

## 4. The approvals strip

The strip is **derived, not stored**. The page aggregates the `waiting`
items from the newest snapshot of every system into one list, each item
carrying its `systemKey` and system `label` alongside its own fields.
Ordering: items with a `due` date first, earliest due first; then items
without a due date, in system order. The schema defines this aggregated
item as `ApprovalsStripItem`. The strip's count is the page's headline
"waiting on you" number; when it is zero, the owner is genuinely
unblocked.

## 5. Evidence labels

The label says how real a system is, and it must be earned:

- **Designed**: planned on paper; nothing built.
- **Prototyped**: something runs, but it has not been tested against the
  real source end to end.
- **Implemented and tested**: built, wired to the real source, and
  verified against it.
- **Unknown**: the reader could not establish the state this run. Unknown
  is an honest answer; a guessed label is not.

A snapshot whose numbers could not be verified this run says so in its
`note` and keeps its previous honest label; it never upgrades itself.

## 6. Item state (check-off)

Owners act on items: a waiting item gets done, a daily action gets done.
State is an **append-only event log**, never an edit to a snapshot.

| Field | Required | Shape | Meaning |
| --- | --- | --- | --- |
| `key` | yes | string, max 600 | The item's derived key (section 3 for waiting items; `action:<normalized text>` for North Star actions). |
| `kind` | yes | enum | `waiting` or `action` in the cockpit core. |
| `state` | yes | enum | `done`, `saved`, `archived`, or `active`. `active` is how an item is restored. |
| `label` | yes | string, max 300 | The item's text at the time of the event, so the archive stays readable even if the item later changes. |
| `payload` | no | string, max 4000, or null | Optional extra context for the event. |

The current state of an item is its **latest** event. The Archive view
lists every item whose latest state is not `active`, with one-tap
restore. Nothing is ever deleted.

## 7. North Star snapshot

One per cockpit, refreshed on its own cadence. It tracks the single goal
that matters most.

| Field | Required | Shape | Meaning |
| --- | --- | --- | --- |
| `goalMonthly` | yes | integer, 1 or more | The monthly target, in whole currency units, e.g. `25000`. |
| `currentMonthly` | yes | integer, 0 or more | Verified current monthly figure, same units. Verified means read from the money source, never estimated. |
| `goalLabel` | yes | string, max 120 | The goal as a phrase, e.g. "$25,000 a month in revenue". |
| `targetLabel` | yes | string, max 80 | When it is due, e.g. "By next December". |
| `takenAt` | yes | string, max 40 | When the numbers were read, ISO 8601. |
| `source` | yes | string, max 160 | Where the revenue figure was verified. |
| `leadingIndicators` | yes | array, 1 to 8 | Metrics in the same `{label, value, sub}` shape as section 2; the numbers that move before revenue does. |
| `dailyActions` | yes | array, 5 to 10 | Today's actions. See below. |
| `note` | no | string, max 600, or null | Context, e.g. why the bar sits where it sits. |

Progress percent is computed: `currentMonthly / goalMonthly * 100`,
never stored.

**Daily action:**

| Field | Required | Shape | Meaning |
| --- | --- | --- | --- |
| `text` | yes | string, max 300 | The action, one line. |
| `category` | yes | enum | `Visitor intelligence`, `Business health`, `Growth intelligence`, or `Research`. The tag says which lens produced the action. |
| `detail` | no | string, max 240 | Why this action, today. |

Daily actions use the same item-state log as waiting items, with kind
`action` and keys derived as `action:<normalized text>`.

## 8. Staleness

Every snapshot carries its own age: now minus `takenAt`. A system whose
newest snapshot is older than the cockpit's stale threshold (24 hours is
the recommended default; make it a named setting, not a constant buried
in code) is flagged **stale** on its card and in the headline stats. A
stale flag is information, not an error: it tells the owner exactly how
much to trust what they are looking at. Never hide a stale system, never
refresh its timestamp without re-reading its source, and never present a
stale number as current.
