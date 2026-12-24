// Filmmaker Cockpit demo data.
//
// EVERYTHING in this file is placeholder data for a fictional studio,
// Lantern Works Studio, and its fictional micro-drama "Harbor Lights".
// No real business, person, production, or metric appears here.
//
// Timestamps are computed relative to page load so the demo always shows
// a realistic mix of fresh and stale systems whenever it is opened. In a
// real installation this file is replaced by snapshots your own agent
// appends from your real sources, in the shape defined by
// ../snapshot-contract.md.
//
// One demo convenience: each system below carries a "previousMetrics"
// field so the page can show deltas. Stored snapshots never carry it;
// a real page pairs the newest snapshot with the previous one from the
// append-only history and computes deltas from that pairing.

(function () {
  var now = Date.now();
  var HOUR = 3600 * 1000;

  function hoursAgo(h) {
    return new Date(now - h * HOUR).toISOString();
  }

  function dueIn(days) {
    var d = new Date(now + days * 24 * HOUR);
    return d.toISOString().slice(0, 10);
  }

  window.COCKPIT_DATA = {
    studioName: "Lantern Works Studio",
    staleAfterHours: 24,

    systems: [
      {
        systemKey: "site",
        label: "Streaming site",
        status: "active",
        statusLabel: "12 live; Episode 13 in early access",
        evidence: "Implemented and tested",
        takenAt: hoursAgo(2),
        source: "Demo placeholder; a real feeder reads the site database",
        metrics: [
          { label: "Episodes live", value: "12", sub: "of 30 planned for Season 1" },
          { label: "Free without sign-in", value: "4" },
          { label: "Plays, last 7 days", value: "1,240", sub: "across all episodes" },
          { label: "Episode 1 completion", value: "46%" }
        ],
        previousMetrics: [
          { label: "Episodes live", value: "11" },
          { label: "Free without sign-in", value: "4" },
          { label: "Plays, last 7 days", value: "1,105" },
          { label: "Episode 1 completion", value: "44%" }
        ],
        cost: "Hosting and streaming run about $38 a month at current volume",
        queue: "Episode 13 early-access window runs until Friday, then it opens to all signed-in viewers",
        risk: "Episode 1 completion is the main leak; the opening 10 seconds are the suspect",
        waiting: [
          { text: "Approve the Episode 14 quote (210 credits) before the weekend generation window", due: dueIn(2), dueLabel: "In 2 days" },
          { text: "Read the two viewer notes flagged on Episode 12" }
        ],
        note: "Episode 13 published to early access this morning; first plays are inside the normal range."
      },
      {
        systemKey: "funnel",
        label: "Outreach funnel",
        status: "active",
        statusLabel: "Replies coming in; follow-ups due",
        evidence: "Implemented and tested",
        takenAt: hoursAgo(3),
        source: "Demo placeholder; a real feeder reads the outreach state file",
        metrics: [
          { label: "Tracked", value: "180" },
          { label: "Contacted", value: "142" },
          { label: "Replied", value: "41", sub: "28.9% of contacted" },
          { label: "Watching 9-plus", value: "3", sub: "the goal state for this funnel" }
        ],
        previousMetrics: [
          { label: "Tracked", value: "172" },
          { label: "Contacted", value: "131" },
          { label: "Replied", value: "38" },
          { label: "Watching 9-plus", value: "3" }
        ],
        cost: "No spend; every send goes through the owner's approval",
        queue: "Next batch of 15 held prospects opens tomorrow morning",
        risk: "The sign-in gate after Episode 4 is the sharpest drop point; 5 of 6 who reached it stopped there",
        waiting: [
          { text: "Approve tomorrow's batch of 15 opener messages" },
          { text: "Personally reply to the viewer who finished all 12 episodes last night" }
        ],
        note: null
      },
      {
        systemKey: "production",
        label: "Episode production",
        status: "active",
        statusLabel: "Episode 14 in stills; Episode 13 published",
        evidence: "Implemented and tested",
        takenAt: hoursAgo(5),
        source: "Demo placeholder; a real feeder reads production lane notes",
        metrics: [
          { label: "Episode in focus", value: "Ep 14" },
          { label: "Takes approved", value: "6 of 9", sub: "start pictures stage" },
          { label: "Spend, this episode", value: "$0", sub: "quote not yet approved; no generation has run" },
          { label: "Episodes delivered", value: "13" }
        ],
        previousMetrics: [
          { label: "Episode in focus", value: "Ep 13" },
          { label: "Takes approved", value: "9 of 9" },
          { label: "Spend, this episode", value: "$96" },
          { label: "Episodes delivered", value: "12" }
        ],
        cost: "Episode 14 quote is 210 credits, inside the 300-credit per-episode cap",
        queue: "Start pictures for Episode 14 are gated and waiting on the quote approval",
        risk: "A new location in Episode 14 has no locked set reference yet; stills come before any motion spend",
        waiting: [
          { text: "Approve the Episode 14 quote (210 credits) before the weekend generation window", due: dueIn(2), dueLabel: "In 2 days" }
        ],
        note: "One item appears on both the site and production cards on purpose: the strip deduplicates nothing, so write each waiting item on the card that owns the work."
      },
      {
        systemKey: "social",
        label: "Scheduler & social",
        status: "ok",
        statusLabel: "Queue healthy through next week",
        evidence: "Implemented and tested",
        takenAt: hoursAgo(4),
        source: "Demo placeholder; a real feeder reads the scheduler API",
        metrics: [
          { label: "Channels connected", value: "3", sub: "short-video, photo, and long-video" },
          { label: "Posts scheduled", value: "18", sub: "through next Sunday" },
          { label: "Posts sent, 7 days", value: "21" },
          { label: "Best post, 7 days", value: "412 views", sub: "the Episode 12 dock scene clip" }
        ],
        previousMetrics: [
          { label: "Channels connected", value: "3" },
          { label: "Posts scheduled", value: "15" },
          { label: "Posts sent, 7 days", value: "21" },
          { label: "Best post, 7 days", value: "365 views" }
        ],
        cost: "Scheduler plan is $15 a month",
        queue: "Hook-clip batch for Episodes 12 and 13 is scheduled but not yet reviewed",
        risk: "Comments are near zero across channels; the clips end without a question",
        waiting: [
          { text: "Review the hook-clip batch before it starts posting on Friday", due: dueIn(3), dueLabel: "In 3 days" }
        ],
        note: null
      },
      {
        systemKey: "newsletter",
        label: "Newsletter & list",
        status: "waiting",
        statusLabel: "Next send drafted; list growing slowly",
        evidence: "Prototyped",
        takenAt: hoursAgo(27),
        source: "Demo placeholder; a real feeder reads the signup table",
        metrics: [
          { label: "Email list", value: "46" },
          { label: "New this week", value: "5" },
          { label: "Last send open rate", value: "38%" }
        ],
        previousMetrics: [
          { label: "Email list", value: "41" },
          { label: "New this week", value: "4" },
          { label: "Last send open rate", value: "35%" }
        ],
        cost: "Sending is free at this list size",
        queue: "Friday send is drafted and waits on the Episode 13 link check",
        risk: "Sign-in emails from the site landed in spam in the last test; deliverability needs a check before the list grows",
        waiting: [
          { text: "Confirm the Friday newsletter copy once Episode 13 is public", due: dueIn(3), dueLabel: "In 3 days" }
        ],
        note: "This card is intentionally older than the stale threshold so the demo shows a stale flag on a card that is merely slow, not broken."
      },
      {
        systemKey: "ads",
        label: "Advertising",
        status: "attention",
        statusLabel: "Campaigns paused; account needs a look",
        evidence: "Unknown",
        takenAt: hoursAgo(50),
        source: "Demo placeholder; no live read in this demo",
        metrics: [
          { label: "Campaigns", value: "2, paused" },
          { label: "Spend, last active week", value: "$24" }
        ],
        previousMetrics: [],
        cost: "No spend while paused",
        queue: "Nothing running",
        risk: "This snapshot is two days old and labeled Unknown on purpose: the demo shows how the panel treats a system it could not verify",
        waiting: [
          { text: "Decide whether the paused test campaign restarts in January or stays off", due: dueIn(9), dueLabel: "In 9 days" }
        ],
        note: null
      },
      {
        systemKey: "money",
        label: "Money & sales",
        status: "flat",
        statusLabel: "First sales in; still small",
        evidence: "Implemented and tested",
        takenAt: hoursAgo(8),
        source: "Demo placeholder; a real feeder reads the payment provider's records",
        metrics: [
          { label: "Verified revenue, this month", value: "$86" },
          { label: "Early-access passes", value: "3" },
          { label: "Supporter tips", value: "2" }
        ],
        previousMetrics: [
          { label: "Verified revenue, this month", value: "$41" },
          { label: "Early-access passes", value: "1" },
          { label: "Supporter tips", value: "2" }
        ],
        cost: "Payment fees run about 3% of revenue",
        queue: "Episode 13 early-access window is the current revenue test",
        risk: "Revenue is real but tiny; the list and the early-access window are the whole engine at this size",
        waiting: [],
        note: null
      }
    ],

    northStar: {
      goalMonthly: 25000,
      currentMonthly: 86,
      goalLabel: "$25,000 a month in revenue",
      targetLabel: "By next December",
      takenAt: hoursAgo(2),
      source: "Demo placeholder; a real North Star verifies revenue from the money source",
      leadingIndicators: [
        { label: "Email list", value: "46", sub: "the asset that converts" },
        { label: "Watching 9-plus", value: "3", sub: "viewers past the gate" },
        { label: "Episodes live", value: "12", sub: "of 30 planned" }
      ],
      dailyActions: [
        { text: "Approve the Episode 14 quote so the weekend window is not lost", category: "Business health", detail: "210 credits, inside the per-episode cap; stills are gated and waiting." },
        { text: "Personally reply to the viewer who finished all 12 episodes", category: "Visitor intelligence", detail: "Personal replies are what moved viewers to the gate in this funnel." },
        { text: "Check the Episode 4 gate number at tonight's review", category: "Visitor intelligence", detail: "Gate crossing, Episode 1 completion, and new sign-ups are the three numbers that decide the next fix." },
        { text: "Post the dock-scene clip with a question at the end", category: "Growth intelligence", detail: "Comments are near zero; the last three clips ended without asking anything." },
        { text: "Read one teardown of a competitor's early-access offer", category: "Research", detail: "Fifteen minutes; note the price and the window length only." }
      ],
      note: "Revenue is verified at $86, so the progress bar sits near zero and the leading indicators carry the motion: list, gate, and live episodes are what convert first."
    }
  };
})();
