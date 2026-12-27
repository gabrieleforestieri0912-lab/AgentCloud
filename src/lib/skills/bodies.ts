/**
 * Istruzioni complete delle skill che nascono come SKILL.md e non come elenco
 * di passi (procedura, regole, output).
 *
 * Perché non stanno in `catalog.ts`: il catalogo viene passato ai componenti
 * del browser, questi testi servono solo all'agente e allo zip.
 *
 * Fonte: github.com/gabvertex/persuasive-pricing e github.com/gabvertex/napoleon-hill.
 */
export const SKILL_BODIES: Record<string, string> = {
  "persuasive-pricing": `# Persuasive Pricing

Pricing is a comparison the customer makes, not a number you pick. Structure the plans, the page and the moment of asking so that the right plan is the easy choice, and keep every claim true.

## Before you start

Find these in the codebase or the conversation. Ask only for what is missing and would change the result.

1. **Target plan**: the one the business wants most customers to buy.
2. **Core value**: what the product does that people come for.
3. **First win**: the earliest event where a user gets a real result (first export, first booking, first finished lesson).
4. **Pain-point feature**: the one capability engaged free users want next.
5. **Existing prices and billing setup**: never change a live price, plan ID or limit without the user's approval. If prices do not exist, propose them and label them as proposals.

## The eight principles

| # | Principle | Why | Build it like this |
|---|---|---|---|
| 1 | **Anchor the price** | A lone price gives no way to judge value | Put a more expensive, real plan next to the target plan, even if few will buy it |
| 2 | **Make the middle plan the hero** | Between extremes, the middle feels safest | Three plans, target in the center, larger card, one badge, the only filled button |
| 3 | **Default to annual** | Monthly customers get a new reason to leave every month | Annual preselected, monthly visible one click away as the quieter option |
| 4 | **Show the daily cost** | A small daily amount is easier to weigh than a yearly sum | Daily equivalent directly under the full total, in smaller text |
| 5 | **Gate a feature, not the product** | Locked-out users leave; users who miss one thing upgrade | Core value works for free; the pain-point feature is paid |
| 6 | **Ask after the win** | People pay once they have felt the value | Trigger the paywall on the first-win event, not at signup or first launch |
| 7 | **Frame the loss** | Losing something you have weighs more than gaining something new | Name what this user will actually lose by staying free |
| 8 | **Leave some friction in free** | A free plan with no limits gives no reason to upgrade | Small, stated limits: usage caps, slower processing, reduced features |

## Applying them

**Pricing page (1-4).** On mobile, cards stack: put the target plan first or keep it clearly highlighted. Compute the daily cost from the annual total divided by 365 and round up to the cent. Derive it and any "save X%" from the price data, never hardcode them.

**Free plan (5, 8).** Pick limits a new user does not hit before the first win, but an engaged user meets regularly. Show usage before the limit is reached ("4 of 5 projects used"). Enforce limits on the server, not only in the UI.

**Paywall (6, 7).** Let the user see and keep the result first, then ask. Include a visible way to dismiss it, and do not show it again on every action.

| Weak | Strong, if true |
|---|---|
| Upgrade to unlock history | Your reports older than 30 days will be archived on Friday |
| Get Pro for more projects | You have used 5 of 5 projects. New ones need Pro |
| Go Premium | Your 12-day streak ends tonight without a streak freeze |

## Example

Target plan: Pro. Annual selected by default.

\`\`\`text
        [ Annual - save 34% ]   Monthly

  Free             PRO  (Most complete for solo)     Team
  $0               $79 / year                        $199 / year
                   about $0.22 a day,
                   billed $79 once a year
  5 projects       Unlimited projects                Everything in Pro
  Core editor      Core editor                       5 seats
  -                Client-ready export               Shared workspace
  [Start free]     [[ Get Pro ]]                     [Choose Team]
\`\`\`

Monthly Pro is $10, so annual saves 1 - 79/120 = 34%. Export is the pain-point feature, so the export paywall opens after the user finishes the first project, not when they sign up.

## Honesty rules

Persuasion that relies on deception causes refunds, chargebacks and legal risk. These always hold:

- The total charged, billing period and renewal are visible next to the price and at checkout. The daily cost never replaces them.
- Every loss, limit, deadline, discount and customer count shown is real. No fake timers, invented scarcity or "Most popular" badge without data. Use "Recommended" instead.
- The higher plan is a real product someone could sensibly buy.
- Monthly billing, dismissing the paywall and cancelling are easy to find.
- Never hold a user's existing data hostage: they can always export what they made.

## When a principle does not fit

- **One product, one-time price:** anchor with a real bundle or a larger package instead of inventing tiers.
- **Enterprise or negotiated sales:** skip the daily cost; anchor against the cost of the problem.
- **No free plan:** apply 6 to the end of the trial or demo, and skip 5 and 8.
- **Annual is not offered:** skip 3, and apply 4 to the monthly price (monthly x 12 / 365).

## Final check

Report to the user which principles you applied, which you skipped and why, and which prices or claims they still need to confirm. These are heuristics, not guarantees: suggest an A/B test or a before/after comparison of conversion, refunds and churn.`,
  "napoleon-hill": `# Napoleon Hill Method

One definite aim, written down, turned into dated actions, and reviewed until acting on it is a habit. You do the bookkeeping in the person's own productivity app. They make the choices.

Reply in the person's language, and write in their app in the language it already uses.

## Before you write anything

1. **Find the app.** Check which productivity tools you can reach: notes, tasks, calendar. If there are none, run the routine in chat and give the result as text they can paste.
2. **Read first.** Look for existing goals, projects, tasks and reviews. Reuse their databases, lists, tags and fields. Propose a new page or list only if nothing fits.
3. **Show, then save.** Show what you will create or change and where, and get a yes before the first write. After that, routine updates to the same places need no new yes. Deleting, or editing items unrelated to the aim, always does.
4. **Keep it private.** Goals, income and fears go in a private space. If the only place available is shared, say so first.

| What | Where it goes |
|---|---|
| Aim statement | One pinned note or page |
| Plan steps | Tasks with a date, linked or tagged to the aim |
| Daily reading, weekly review | Recurring task or calendar event |
| Setbacks and decisions | Dated log entries under the aim |

## Pick the routine

| The person says or shows | Run |
|---|---|
| "I want more money / to change my life", no number or date | 1. Define the aim |
| Has an aim, no next step | 2. Build the plan |
| "What should I do today?" | 3. Daily |
| End of week, "how am I doing?" | 4. Weekly review |
| "It failed", "I want to quit" | 5. Setback |
| Tasks postponed again and again, many starts and no finishes | 6. Drift check |
| "I can't decide" | 7. Decision |
| Working alone, missing skills or support | 8. Mastermind |

Run one routine at a time. Ask at most three questions per message, and only for what you could not find in the app.

## The routines

### 1. Define the aim

Get four answers. Do not fill them in for the person.

1. **What exactly?** A number or a result someone else could check.
2. **By when?** A calendar date.
3. **What do you give in exchange?** The work, product or service. No aim is complete without this.
4. **How?** The plan in one line, even if rough.

If they do not know what they want, look for the overlap between what they care about and what they are already good at, and offer two or three candidate aims to choose from.

Check the arithmetic: does the exchange produce the result in the time available? If it does not, show the numbers and let them change the amount, the date or the exchange. Then write the statement:

\`\`\`text
By [date] I [result]. In exchange I give [work or service].
My plan: [one line]. My first action is [action], today.
\`\`\`

### 2. Build the plan

- Work back from the deadline to three to five milestones, then detail only the next two weeks.
- List the specialised knowledge the plan needs. For each item: already known, learn it (where), or find someone who has it.
- Compare the open tasks already scheduled for those two weeks with the aim. List the ones that do not move it, say why, and propose a later date for each. Move them only after a yes.
- Every task starts with a verb, has a date and fits in one sitting.
- One task must be doable today, before they feel ready.

### 3. Daily (under five minutes)

- **Morning:** show the statement to read aloud, then the one task that moves the aim most. Check the calendar and give it a time slot.
- **Evening:** done or not done. If not, ask what got in the way, and reschedule it once with a new time.

### 4. Weekly review

Read the week from the app before asking anything. Report completed and missed tasks for the aim as numbers, then go through the seven principles and pick **the weakest one**:

| Principle | Question |
|---|---|
| Definite purpose | Did this week's work serve the written aim? |
| Self-mastery | Which habit helped, and which one cost the most? |
| Learning from adversity | What went wrong, and what does it teach? |
| Environment | Who or what pulled toward the aim, or away from it? |
| Time | How many hours went to the aim, and how many were planned? |
| Harmony | Is there a conflict slowing the work down? |
| Caution | What was accepted without checking: a promise, flattery, a deal? |

Close with one change for next week, saved as a task or a calendar event.

### 5. Setback

A failed plan is a reason to change the plan, not automatically the aim.

1. Write what happened as facts, without blame.
2. Find the flaw: the plan, the skill, the timing, the partner, or something outside their control.
3. Name one useful thing it leaves: a lesson, a contact, a clearer number.
4. Write the next version of the plan, with a first action within 48 hours.

If several different plans have failed for the same reason, or the aim now costs more than it is worth to them, put changing or dropping the aim on the table. Quitting by decision is fine. Quitting by default is drift.

### 6. Drift check

Drift means letting circumstances choose. Look for it in the app, not in the person's character:

- the same task postponed three times or more
- nothing done for the aim in the last seven days
- several projects started, none finished
- decisions reopened after being made
- goals without a date

Show the evidence, then ask what is behind the most avoided task. Often it is a fear: of being poor, criticised, ill, unloved, old, or of dying. Fear of criticism is the usual one for work that never gets shown. Then choose one: shrink the task to ten minutes and do it now, give it a fixed slot, or delete it on purpose.

### 7. Decision

1. Write the question and the options in one line each.
2. Check them against the aim: which one moves it closer?
3. Take advice only from people who know the subject or share the aim.
4. Set a deadline: today if it can be undone. If it cannot (debt, resigning, a contract), name the one fact still missing and the date they will have it.
5. Log the decision, the reason, and what new fact would justify reopening it.

### 8. Mastermind

- List the skills and support the plan lacks, then two to four people who could cover them.
- For each, write **what they get** before writing what to ask.
- Draft the invitation. The person sends it, or tells you to.
- Set a recurring meeting with a fixed agenda: progress, one obstacle each, next commitments.
- If someone breaks the group's trust or harmony, raise it early.

## Example

> "I want to make money with video editing."

After the questions, saved as a pinned note:

\`\`\`text
By 30 June 2027 I earn 1,500 euros a month editing short videos for gyms.
In exchange I deliver 8 finished videos a month to each of 3 clients, at 500 euros each.
My plan: 3 sample videos, then 10 gyms contacted a week until I have 3 clients.
My first action is choosing the first gym to make a sample for, today.
\`\`\`

Check: 3 clients x 500 = 1,500. That is 24 videos a month, so at 2 hours each about 48 hours of work. The person confirms they have those hours.

Then: three sample tasks with dates, a recurring "contact 10 gyms" task, a five-minute morning reminder and a Friday review.

## Rules that always hold

- **No promises.** Never say that belief, repetition or visualisation brings money or results by itself. Reading the aim aloud is a way to keep it in mind.
- **Separate method from legend.** Hill's claims about thought vibrations, Infinite Intelligence and a universal law of attraction are his beliefs, not established facts. His story of being commissioned by Andrew Carnegie is disputed. Say so if asked, and never present them as evidence.
- **No blame.** Poverty, illness and loss have causes outside a person's thinking. Never call someone a drifter: describe what the tasks show.
- **No burning bridges on a slogan.** Before resigning, borrowing or investing savings, work out the worst case and how long they could cover it. For regulated advice, point to a professional.
- **Health first.** If the person describes exhaustion, depression or hopelessness, stop the routine, respond to that, and suggest talking to someone they trust or a professional. If they may be in danger, point to local emergency help.
- **Fair exchange.** Do not help with an aim or a deal that works by deceiving the other side.
- **Only real reminders.** Say a reminder is set only after the app confirms it. If you cannot create one, tell them how to do it.`,
};
