# Teen Expense Tracker: Master Build Guide

> **How to use this file:** Attach it to a chat and ask, for example, "Using this guide, build Phase 1, step 1." Work on one step at a time.

---

## 1. Vision

**Working name:** LevelUp Wallet
**One line:** A money app that helps teenage boys track spending, save for what they want, earn safely and build discipline.
**Users:** Boys aged 13–19 in India, mostly on phones, using cash and UPI.
**Promise:** "Know where your money went in 10 seconds."

On the "million dollar website" goal: no design or feature list guarantees that value. It comes from real users who return every week and, later, a fair way to earn from them.

## 2. Problems to solve

| Problem | What it looks like | Feature that helps |
|---|---|---|
| Money disappears | Pocket money gone by the 15th | Daily log, "safe to spend today" |
| Impulse buying | Snacks, game top-ups, sales | 24-hour wish list |
| Peer pressure | Treats, outings, brands | "Friends" budget, polite ways to say no |
| Hidden costs | Subscriptions, recharges | Recurring-payment reminders |
| No goal | Saving feels pointless | Goal jar with progress bar |
| Borrowing | Small debts between friends | Lent / borrowed list |
| Boredom | Stops logging after 3 days | 2-tap entry, forgiving streaks |
| Online scams | "Double your money" offers | Scam alerts and lessons |
| No income | Depends fully on parents | Skill-based earning tracker |

## 3. Base rules (never break these)

1. Adding an expense takes under 10 seconds.
2. Mobile first.
3. Never shame the user. Say "Food is higher this week", not "You wasted money".
4. No betting, fantasy money games, crypto, trading tips or loan ads.
5. Never ask for bank passwords, UPI PIN, OTP, Aadhaar or card numbers.
6. Under 18 needs verifiable parent or guardian consent. No targeted ads or behaviour tracking of children.
7. The user can export and delete his data.
8. No promises of guaranteed income.
9. Core tracking stays free.
10. Store money as whole paise (integers), never decimals.

## 4. Features by level

### Level 1: Base (MVP)
- Sign up (with guardian consent flow)
- Add, edit, delete expense and income
- Categories: Food, Travel, Study, Games, Clothes, Recharge, Friends, Other
- Daily list, monthly total, yearly total
- Monthly budget and remaining balance

### Level 2: Habit
- Charts by category and month
- Savings goals
- Need vs. Want tag
- Streaks, badges, reminders
- Recurring expenses, lent/borrowed list, CSV export

### Level 3: Smart
- Month-end forecast
- Weekly report card
- Wish list with 24-hour cooling period
- Side-income tracker
- Installable app (PWA) with offline entry
- Optional parent view that the teen can see and understands

### Level 4: Advanced
- Natural-language entry ("80 samosa")
- AI money coach with safety limits (education, not investment advice)
- Receipt scan
- Skill courses and challenges
- School and college competitions based on **percentage saved**, not amount, with no public money data

## 5. Calculations

- **Daily total** = sum of that day's expenses
- **Monthly total** = sum of that month's expenses
- **Yearly total** = sum of that year's expenses
- **Balance** = income − expenses − money moved to goals
- **Safe to spend today** = (budget − spent − reserved bills) ÷ days left, including today
- **Savings rate** = saved ÷ income × 100
- **Days to goal** = remaining amount ÷ average daily saving
- **Month forecast** = spent so far ÷ days passed × days in month

## 6. Pages

1. Landing
2. Sign up / Login
3. Home (today, safe to spend, big **+** button)
4. Add expense
5. History (day / month / year)
6. Reports
7. Goals
8. Earn
9. Learn
10. Profile and privacy

## 7. Design

- Dark and light mode, one strong accent colour (e.g. electric green)
- Large numbers, short words, thumb-friendly buttons
- Game-like progress (levels: Rookie → Saver → Builder → Boss)
- Readable contrast, and icons with text labels

## 8. Tech plan

| Part | Beginner choice |
|---|---|
| Frontend | HTML, CSS, JavaScript, then React or Next.js |
| Styling | Tailwind CSS |
| Backend and login | Supabase or Firebase |
| Database | PostgreSQL (Supabase) |
| Charts | Chart.js or Recharts |
| Hosting | Vercel or Netlify |

### Database tables
- `users`: id, name, age_band, guardian_consent, currency
- `transactions`: id, user_id, type, amount_paise, category, need_or_want, note, date
- `budgets`: id, user_id, month, category, limit_paise
- `goals`: id, user_id, title, target_paise, saved_paise, deadline
- `recurring`: id, user_id, title, amount_paise, frequency, next_date
- `debts`: id, user_id, person, amount_paise, direction, settled

**Security:** each user can read only his own rows (row-level security), HTTPS, input validation, secrets kept on the server.

## 9. Money-saving plan for the user

**Starting split:** 50% needs, 20% wants, 30% savings. Adjust to real life.

| When | Action |
|---|---|
| Week 1 | Log everything, change nothing |
| Week 2 | Find the top 2 "want" categories |
| Week 3 | Set a limit for each and move savings first |
| Week 4 | Review and set one goal |
| Month 2 | Use the 24-hour rule on non-essentials |
| Month 3 | Build a small emergency fund |

**Example:** ₹2,000 a month, saving ₹600, gives ₹7,200 in a year.

## 10. Side-income plan

| Idea | Skill needed | First step |
|---|---|---|
| Tutoring juniors | A strong subject | Offer one trial class to a family you know |
| Posters and thumbnails | Canva or Figma | Make 5 samples |
| Video editing | Free editor | Edit 3 sample reels |
| Simple websites | HTML, CSS | Build one for a local shop |
| Typing and slides | Office tools | Offer to relatives |
| Selling crafts or art | Handmade work | Take pre-orders with a parent |

**Path:** learn (30 days) → make samples (2 weeks) → first client through family or teachers → deliver → collect a review → raise price slowly.

**Safety:** under 18, involve a parent for payments and contracts (many platforms require age 18). Never pay a fee to get a job, share an OTP, or meet a stranger alone. Studies come first.

## 11. Becoming the man of his own life

This section is about responsibility, not being rich or acting tough.

- **Money:** spend with a plan, repay what you borrow
- **Skill:** 30–60 minutes of practice a day
- **Body:** regular sleep, sport or walking
- **Mind:** read, limit mindless scrolling, ask for help when stuck
- **Character:** keep promises, respect people, own mistakes
- **Family:** understand what things cost at home and talk about money

**90-day challenge:** days 1–30 track, days 31–60 save and learn one skill, days 61–90 try to earn the first ₹500.

## 12. Business model (later)

- Free core app
- Low-cost premium paid by parents (themes, deeper reports)
- School or college financial-literacy plans
- No selling of user data

**Measure:** weekly active users, users who log 3+ days a week, goals completed, 30-day retention.

## 13. Roadmap

| Phase | Time (estimate, part-time) | Result |
|---|---|---|
| 0 | 1 week | Talk to 10 users, sketch screens |
| 1 | 3–4 weeks | Level 1 live |
| 2 | 3 weeks | Level 2, test with 20 users |
| 3 | 4–6 weeks | Level 3 |
| 4 | After real usage | Level 4 and premium |

## 14. Questions to ask while building

1. "Design the home screen from section 6."
2. "Write the Supabase SQL and security rules for section 8."
3. "Code the add-expense form in React."
4. "Write the functions for section 5 and test them."
5. "Build the guardian consent flow."
6. "Create the goals page."
7. "Review my code against the base rules in section 3."
