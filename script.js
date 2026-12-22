/* ============================================================
   Ticket Triage Agent — script.js
   ------------------------------------------------------------
   This is the "agent brain" of the demo.

   It is intentionally rule-based and transparent, so every
   decision can be explained:
     1. Read the ticket text
     2. Classify the category using keyword rules
     3. Calculate priority from impact + urgency + risk words
     4. Flag SLA risk and escalation risk
     5. Route to a team, suggest a knowledge article
     6. Draft next actions and a first response
     7. Wait for human approval before anything is sent

   Later, these rules can be replaced with an LLM API call
   without changing the HTML or CSS.
   ============================================================ */


/* ---------- 1. CATEGORY RULES ----------
   Each category has:
   - keywords : words that suggest this category
   - team     : who should own the ticket
   - actions  : first steps for that team               */
const CATEGORY_RULES = [
  {
    name: "Application Incident",
    team: "Application Support L2",
    knowledge: 'KB-101: "Application outage — first checks and incident bridge steps"',
    keywords: ["down", "outage", "error", "500", "crash", "not working",
               "broken", "fail", "login", "checkout", "page"],
    actions: [
      "Check application health and recent deployments",
      "Confirm how many users are affected",
      "Open an incident bridge if impact is critical",
      "Post a status update to stakeholders"
    ]
  },
  {
    name: "Access Management",
    team: "Access Management",
    knowledge: 'KB-204: "Dashboard access — approval and role checklist"',
    keywords: ["access", "permission", "password", "account", "login access",
               "approval", "dashboard access", "role"],
    actions: [
      "Verify requester identity and manager approval",
      "Check the correct access role for the tool",
      "Grant access and confirm with the user",
      "Close with access-expiry information"
    ]
  },
  {
    name: "Data / SQL Issue",
    team: "Data / SQL Support",
    knowledge: 'KB-317: "Report totals mismatch — SQL validation steps"',
    keywords: ["data", "report", "sql", "query", "dashboard", "numbers",
               "mismatch", "totals", "power bi", "excel"],
    actions: [
      "Compare report output with source data",
      "Validate the SQL query and filters",
      "Check the last successful data refresh",
      "Re-run and share corrected numbers"
    ]
  },
  {
    name: "Email / Campaign Production",
    team: "Email Production",
    knowledge: 'KB-402: "Email rendering QA — Outlook, links, images, alt text"',
    keywords: ["email", "campaign", "rendering", "outlook", "template",
               "html", "link", "image", "newsletter"],
    actions: [
      "Reproduce the rendering issue in a test inbox",
      "Check HTML, links, images and alt text",
      "Fix and re-run pre-launch QA checks",
      "Confirm launch readiness with stakeholders"
    ]
  },
  {
    name: "Service Request",
    team: "Service Desk L1",
    knowledge: 'KB-118: "Standard service requests — routine queue process"',
    keywords: ["request", "update", "change", "add", "remove", "new",
               "distribution list", "install"],
    actions: [
      "Confirm the exact change requested",
      "Check if approval is required",
      "Complete the request in the routine queue",
      "Confirm completion with the requester"
    ]
  }
];


/* ---------- 2. PRIORITY RULES ----------
   Priority = impact score + urgency score + risk bonus.
   Higher score = higher priority (P1 is most critical).   */
const IMPACT_SCORE  = { low: 0, medium: 1, high: 2, critical: 3 };
const URGENCY_SCORE = { low: 0, medium: 1, high: 2 };

/* Words that automatically raise risk */
const RISK_WORDS = ["down", "outage", "all users", "customers",
                    "urgent", "production", "cannot", "stopped"];

/* SLA target for each priority level */
const SLA_BY_PRIORITY = {
  P1: "4 hours",
  P2: "8 hours",
  P3: "24 hours",
  P4: "72 hours"
};


/* Same SLA targets as numbers, for risk calculation */
const SLA_HOURS = { P1: 4, P2: 8, P3: 24, P4: 72 };


/* ---------- 3. SAMPLE TICKETS ----------
   Used by the one-click sample buttons in the demo.      */
const SAMPLE_TICKETS = {
  outage: {
    title: "Production checkout page is down",
    description: "Customers cannot complete payment. The page shows a 500 error for all users since 10:15 AM.",
    impact: "critical",
    urgency: "high",
    waiting: "2"
  },
  access: {
    title: "Need access to reporting dashboard",
    description: "I joined the analytics team this week and need dashboard access to view campaign reports. My manager has approved.",
    impact: "medium",
    urgency: "medium",
    waiting: "6"
  },
  data: {
    title: "Sales report totals do not match source data",
    description: "The Power BI report shows lower totals than the SQL query output for yesterday. Please check the data refresh.",
    impact: "high",
    urgency: "medium",
    waiting: "18"
  },
  email: {
    title: "Campaign email not rendering in Outlook",
    description: "The hero image and CTA button are broken in Outlook. The campaign launch is planned for tomorrow morning.",
    impact: "medium",
    urgency: "high",
    waiting: "0"
  }
};


/* ---------- 4. HELPER FUNCTIONS ---------- */

/* Count how many keywords from a list appear in the text */
function countMatches(text, keywords) {
  return keywords.filter(function (word) {
    return text.includes(word);
  }).length;
}

/* Decide the category with the highest keyword score */
function classifyTicket(text) {
  let bestCategory = CATEGORY_RULES[CATEGORY_RULES.length - 1]; // default: Service Request
  let bestScore = 0;

  CATEGORY_RULES.forEach(function (category) {
    const score = countMatches(text, category.keywords);
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  });

  return { category: bestCategory, matchCount: bestScore };
}

/* Convert impact + urgency + risk into P1–P4 */
function calculatePriority(text, impact, urgency) {
  let score = IMPACT_SCORE[impact] + URGENCY_SCORE[urgency];

  if (countMatches(text, RISK_WORDS) > 0) {
    score += 1; // risk words push priority one level up
  }

  if (score >= 5) return "P1";
  if (score >= 3) return "P2";
  if (score >= 2) return "P3";
  return "P4";
}

/* Simple sentiment check from frustrated-sounding words */
function detectSentiment(text) {
  const frustratedWords = ["urgent", "again", "still", "frustrated",
                           "angry", "escalate", "unacceptable"];
  return countMatches(text, frustratedWords) > 0
    ? "Frustrated — reply with extra care"
    : "Neutral";
}

/* Confidence grows with the number of keyword matches */
function calculateConfidence(matchCount) {
  return Math.min(72 + matchCount * 6, 97) + "%";
}

/* SLA risk: how much of the SLA clock is already used */
function calculateSlaRisk(priority, waitingHours) {
  const usedRatio = waitingHours / SLA_HOURS[priority];
  if (usedRatio >= 1)   return "Breached — SLA time already exceeded";
  if (usedRatio >= 0.5) return "High — over half the SLA time used";
  if (usedRatio >= 0.25) return "Medium — SLA clock is moving";
  return "Low — well within SLA";
}

/* Escalation risk: priority + sentiment + SLA pressure combined.
   This protects the zero-escalation standard from service delivery. */
function calculateEscalationRisk(priority, sentiment, waitingHours) {
  let score = 0;
  if (priority === "P1") score += 3;
  if (priority === "P2") score += 2;
  if (priority === "P3") score += 1;
  if (sentiment.startsWith("Frustrated")) score += 2;
  if (waitingHours / SLA_HOURS[priority] >= 0.5) score += 2;

  if (score >= 4) return "High — update stakeholders now";
  if (score >= 2) return "Medium — keep requester updated";
  return "Low — routine handling is fine";
}

/* Build a polite, ready-to-edit first response */
function draftReply(category, priority, team) {
  return "Hi, thank you for raising this. We have logged your ticket as " +
    priority + " (" + category.name + ") and assigned it to " + team + ". " +
    "Our target response time is " + SLA_BY_PRIORITY[priority] + ". " +
    "We will keep you updated here — please share any error screenshots " +
    "if you have them.";
}


/* ---------- 5. MAIN TRIAGE FUNCTION ---------- */
function runTriage(title, description, impact, urgency, waitingHours) {
  const text = (title + " " + description).toLowerCase();

  const result    = classifyTicket(text);
  const category  = result.category;
  const priority  = calculatePriority(text, impact, urgency);
  const sentiment = detectSentiment(text);

  return {
    category:   category.name,
    team:       category.team,
    priority:   priority,
    sla:        SLA_BY_PRIORITY[priority],
    confidence: calculateConfidence(result.matchCount),
    sentiment:  sentiment,
    escalation: calculateEscalationRisk(priority, sentiment, waitingHours),
    slaRisk:    calculateSlaRisk(priority, waitingHours),
    knowledge:  category.knowledge,
    activity: [
      "Classifier tool: matched " + result.matchCount + " keyword(s) → " + category.name,
      "Priority engine: " + impact + " impact + " + urgency + " urgency → " + priority,
      "SLA checker: target " + SLA_BY_PRIORITY[priority] + ", waiting " + waitingHours + " hr(s)",
      "Escalation guard: risk assessed before routing",
      "Knowledge search: suggested " + category.knowledge.split(":")[0],
      "Response drafter: first reply prepared for human approval"
    ],
    actions:    category.actions,
    reply:      draftReply(category, priority, category.team),
    reason:
      "The ticket matched " + result.matchCount + " keyword(s) for " +
      category.name + ". With " + impact + " impact and " + urgency +
      " urgency, the agent set priority " + priority +
      " and routed it to " + category.team + "."
  };
}


/* ---------- 6. SHOW THE RESULT ON THE PAGE ---------- */
function showResult(decision) {
  document.getElementById("result-empty").hidden = true;
  document.getElementById("result-content").hidden = false;

  document.getElementById("result-category").textContent   = decision.category;
  document.getElementById("result-team").textContent       = decision.team;
  document.getElementById("result-sla").textContent        = decision.sla;
  document.getElementById("result-confidence").textContent = decision.confidence;
  document.getElementById("result-sentiment").textContent  = decision.sentiment;
  document.getElementById("result-reason").textContent     = decision.reason;
  document.getElementById("result-reply").textContent      = decision.reply;
  document.getElementById("result-knowledge").textContent  = decision.knowledge;

  /* Risk fields get a colour class based on their level */
  const escalationEl = document.getElementById("result-escalation");
  escalationEl.textContent = decision.escalation;
  escalationEl.className = "risk-" + decision.escalation.split(" ")[0].toLowerCase();

  const slaRiskEl = document.getElementById("result-sla-risk");
  slaRiskEl.textContent = decision.slaRisk;
  slaRiskEl.className = decision.slaRisk.startsWith("Low")
    ? "risk-low"
    : decision.slaRisk.startsWith("Medium") ? "risk-medium" : "risk-high";

  /* Agent activity log */
  const activityList = document.getElementById("result-activity");
  activityList.innerHTML = "";
  decision.activity.forEach(function (step) {
    const item = document.createElement("li");
    item.textContent = step;
    activityList.appendChild(item);
  });

  /* Every new draft starts again at "waiting for human review" */
  document.getElementById("approval-status").textContent =
    "Waiting for a human to review this draft.";

  /* Priority badge gets both its label and its colour class */
  const badge = document.getElementById("result-priority");
  badge.textContent = decision.priority;
  badge.className = "priority-badge priority-" + decision.priority.toLowerCase();

  /* Build the next-actions list */
  const actionList = document.getElementById("result-actions");
  actionList.innerHTML = "";
  decision.actions.forEach(function (action) {
    const item = document.createElement("li");
    item.textContent = action;
    actionList.appendChild(item);
  });
}


/* ---------- 7. CONNECT THE FORM ---------- */
const form = document.getElementById("triage-form");

form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading

  const title       = document.getElementById("ticket-title").value.trim();
  const description = document.getElementById("ticket-description").value.trim();
  const impact      = document.getElementById("ticket-impact").value;
  const urgency     = document.getElementById("ticket-urgency").value;
  const waiting     = Number(document.getElementById("ticket-waiting").value);

  if (!title) return; // HTML "required" already guards this

  showResult(runTriage(title, description, impact, urgency, waiting));
});


/* ---------- 8. SAMPLE TICKET BUTTONS ---------- */
document.querySelectorAll("[data-sample]").forEach(function (button) {
  button.addEventListener("click", function () {
    const sample = SAMPLE_TICKETS[button.dataset.sample];

    document.getElementById("ticket-title").value       = sample.title;
    document.getElementById("ticket-description").value = sample.description;
    document.getElementById("ticket-impact").value      = sample.impact;
    document.getElementById("ticket-urgency").value     = sample.urgency;
    document.getElementById("ticket-waiting").value     = sample.waiting;

    showResult(runTriage(sample.title, sample.description,
                         sample.impact, sample.urgency,
                         Number(sample.waiting)));
  });
});


/* ---------- 9. QUEUE FILTER BUTTONS ---------- */
const filterButtons = document.querySelectorAll("[data-filter]");
const ticketRows    = document.querySelectorAll(".ticket-row");

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {

    /* Highlight only the clicked filter */
    filterButtons.forEach(function (btn) {
      btn.classList.remove("chip-active");
    });
    button.classList.add("chip-active");

    /* Show matching rows, hide the rest, update the count */
    const selected = button.dataset.filter;
    let visibleCount = 0;
    ticketRows.forEach(function (row) {
      const shouldShow =
        selected === "all" || row.dataset.priority === selected;
      row.style.display = shouldShow ? "" : "none";
      if (shouldShow) visibleCount += 1;
    });
    document.getElementById("record-count").textContent =
      visibleCount + (visibleCount === 1 ? " record" : " records");
  });
});


/* ---------- 10. HUMAN APPROVAL BUTTONS ----------
   The agent never sends anything itself. A person must
   approve, edit, or reject every drafted response.       */
const APPROVAL_MESSAGES = {
  approved: "✓ Approved by human — draft is ready to send to the requester.",
  edit:     "✎ Marked for edit — a human will improve this draft before sending.",
  rejected: "✕ Draft rejected — the team will write a fresh response."
};

document.querySelectorAll("[data-approval]").forEach(function (button) {
  button.addEventListener("click", function () {
    document.getElementById("approval-status").textContent =
      APPROVAL_MESSAGES[button.dataset.approval];
  });
});


