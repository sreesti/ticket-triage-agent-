# Ticket Triage Agent for Service Delivery

A portfolio website by **Sreesti**, built with clean **HTML5 + CSS3 + Vanilla JavaScript** — no framework, no library.

**Live demo:** https://sreesti.github.io/ticket-triage-agent-/

## Why this project

This project uses "agentic AI" properly — not as a buzzword — and supports both sides of my experience:

1. **Service Delivery / Application Support Senior Analyst** — my Accenture experience (300+ tickets in Jira/ServiceNow, team of ~8, zero escalations) turned into a working agent.
2. **Marketing / Campaign Operations Senior Analyst** — the agent also handles email/campaign-production and data-report tickets, matching my current GOC work (6–8 campaigns a month, HTML/CSS build, unit testing, launch-readiness checks).

HTML/CSS are my strong suits, and this project shows them off in an operations context.

## What the agent does

1. **Observes** — reads title, description, business impact, urgency and waiting time
2. **Classifies** — incident, access, data/SQL, email production, or service request
3. **Prioritises** — sets P1–P4 and the matching SLA target
4. **Flags risk** — calculates SLA risk (how much of the SLA clock is used) and escalation risk (priority + sentiment + SLA pressure)
5. **Routes** — assigns the owning team with a clear reason, and suggests a knowledge article
6. **Responds** — drafts next actions and a first reply
7. **Waits for human approval** — Approve / Needs edit / Reject buttons. The agent prepares, a human decides. That human-in-the-loop step, plus the visible agent activity log (tools used), is what makes it genuinely "agentic".

## How to run it

1. Download / unzip the project folder.
2. Open `index.html` in any browser. That's it — no server or install needed.
3. Try the **Live Demo** section, or click a sample ticket.

## Project structure

```
ticket-triage-agent/
├── index.html   → page structure (semantic HTML5)
├── style.css    → all styling (variables, Grid, Flexbox, responsive)
├── script.js    → agent logic (classification, priority, risk, routing)
└── README.md    → this file
```

## How to explain it in an interview

> "I kept the agent logic transparent and rule-based so every decision can be explained. `script.js` scores the ticket text against keyword rules for each category, then combines impact, urgency, waiting time and risk words like 'down' or 'all users' to calculate P1–P4 priority, SLA risk and escalation risk. It routes the ticket to the owning team, suggests a knowledge article, and drafts the first response — but a human must approve before anything is sent. The same interface can later connect to an LLM API and to Jira/ServiceNow without changing the HTML or CSS."

## Skills showcased

- Semantic HTML5 (`header`, `main`, `section`, `article`, `form`, `dl`)
- Modern CSS3: variables, Flexbox, Grid, gradients, shadows and responsive breakpoints
- Vanilla JavaScript: data objects, small single-purpose functions, DOM updates, event listeners
- UX & accessibility: labelled fields, focus states, `aria-live` result panel, readable contrast
- Service-delivery domain knowledge: incident vs. request, P1–P4, SLA and escalation management, Jira/ServiceNow workflows, SQL/Power BI context, first-response quality

## Project summary

> Built an agentic AI Ticket Triage Agent (HTML/CSS/JavaScript) that classifies support tickets, assigns P1–P4 priority, flags SLA and escalation risk, routes to owning teams, suggests knowledge articles, and drafts first responses for human approval — based on service-delivery experience handling 300+ tickets and coordinating a team of ~8 with zero escalations.

## Honest status and roadmap

- **Now:** front-end demo with rule-based logic and sample data. No real tickets, no live AI model yet.
- **Next:** connect an LLM API for summaries and recommendations, keeping human approval.
- **Later:** integrate with Jira/ServiceNow so decisions are written back automatically.

