# Ticket Triage Agent

Hi, I am Sreesti. This is a small project I made with HTML, CSS and
JavaScript. No framework, no library — just the basics, written in a
clean way so anyone can read the code and understand it.

**Live demo:** https://sreesti.github.io/ticket-triage-agent-/

## Why I made this

Most of my work experience is around tickets and campaigns, so I wanted
to make a project from that only, instead of one more to-do app.

At Accenture, I worked in service delivery. I handled 300+ tickets in
Jira and ServiceNow, and I was also coordinating a team of around 8
people. In that whole time we had zero escalations, and honestly that
is the part of my work I am most proud of.

Right now I am at Google Operations Center, where I build email
campaigns using HTML and CSS. I handle around 6–8 campaigns in a month
on my own, including testing and fixing issues before launch.

So this project is a mix of both. HTML and CSS are my strong areas,
and I wanted to show them with a real work problem, not just a design.

## What this tool does

You give it a ticket — title, description, impact, urgency, and how
long it has already been waiting. Then it:

1. Reads the ticket and finds its category — incident, access issue,
   data/SQL issue, email/campaign issue, or a normal service request.
2. Decides the priority, P1 to P4, and the SLA time for it.
3. Checks the risk — is the SLA about to break, and can this ticket
   get escalated if nobody picks it up?
4. Suggests which team should take it, and one knowledge article that
   may help.
5. Writes the next steps and a draft first reply for the user.

One thing I kept from my real work: the reply is only a draft. A person
has to approve it, edit it, or reject it. In my experience, that one
human check saves a lot of trouble later, so I did not want to remove
it just to make the tool look more automatic.

The ticket queue section shows the tickets in rows and columns, like
how we see them in ServiceNow. You can filter by priority also.

## How I built it

- `index.html` — the full page structure. I have used proper tags like
  header, section, article and form.
- `style.css` — all the styling in one file. I used CSS variables,
  Flexbox and Grid, and made it responsive so it works on mobile also.
- `script.js` — the logic part. It matches keywords from the ticket
  text, then uses impact, urgency and waiting time to decide priority
  and risk.

Right now the logic is rule-based, not a live AI model. I kept it like
this on purpose, because I should be able to explain every decision
the tool is taking. If I cannot explain it, I should not put it in my
project.

## How to run

Just open `index.html` in a browser. No server, no installation.
Try the sample tickets in the Live Demo section first — the production
outage one shows the full flow nicely.

## What is not perfect yet

- If someone writes the ticket with spelling mistakes, the keyword
  matching can miss it.
- It cannot see attachments or old ticket history.
- The confidence score is rough. It is only based on how many keywords
  matched.

I know these things, and I am okay with them for now. This is a first
version, not a finished product.

## What I want to do next

- Add an AI model only for writing better summaries and replies. The
  priority and routing decisions will still stay explainable.
- Check for duplicate tickets, because in real queues the same issue
  comes many times.
- One day, connect it with Jira or ServiceNow so tickets come directly
  from there.

## About me

I have almost 4–4.5 years of experience in service delivery and email
campaign operations. My strong areas are HTML, CSS, ticket and SLA
handling, and working with stakeholders. I am also Microsoft Certified
in Power BI and have done SQL training.

You can connect with me on LinkedIn:
https://www.linkedin.com/in/sreestijamuar
