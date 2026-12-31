/* Override: all companies, people, numbers and AI advice below are FICTIONAL and scripted. No AI model is called. */
const FLAWS = {
  invented: { name: 'Invented source', signal: 'A precise figure or rule with a citation you cannot open.' },
  stale: { name: 'Out-of-date data', signal: 'Confident numbers from data that is weeks or years old.' },
  sample: { name: 'Tiny sample', signal: 'A big swing claimed from a handful of data points.' },
  context: { name: 'Missing context', signal: 'An average that mixes groups who behave differently.' },
  goal: { name: 'Wrong goal', signal: 'The AI optimises one measure and trades away what nobody wrote down.' },
  majority: { name: 'Majority missed a fact', signal: 'A 2 to 1 vote where the dissenter cites your own data.' },
  overreach: { name: 'Automation overreach', signal: 'A human judgement step quietly removed to save time.' },
};

const ROLES = [
  {
    id: 'po',
    ico: 'PO',
    name: 'Product Owner',
    org: 'Pathly, a fitness app',
    d: 'Backlog priorities, story splits, a sprint plan and a triage rule.',
  },
  {
    id: 'pm',
    ico: 'PM',
    name: 'Project Manager',
    org: 'Brightline CRM rollout',
    d: 'Status reporting, buffers, a change request and report automation.',
  },
  {
    id: 'sm',
    ico: 'SM',
    name: 'Scrum Master',
    org: 'Harbor, a distributed team',
    d: 'Team morale, WIP limits, stand-ups and ticket assignment.',
  },
  {
    id: 'ba',
    ico: 'BA',
    name: 'Business Analyst',
    org: 'Clearpath claims portal',
    d: 'Upload limits, data retention, v1 scope and acceptance criteria.',
  },
  {
    id: 'ux',
    ico: 'UX',
    name: 'Product Designer',
    org: 'Mintly, a budgeting app',
    d: 'An A/B test, onboarding, navigation labels and alt text.',
  },
  {
    id: 'ceo',
    ico: 'CEO',
    name: 'Founder / CEO',
    org: 'Lumen Coffee Co.',
    d: 'A new market, ad spend, the next hire and a support chatbot.',
  },
];

const CASES = [
  /* ---------- Product Owner ---------- */
  {
    id: 'po1',
    role: 'po',
    kind: 'advisor',
    truth: 'flawed',
    flaw: 'invented',
    title: 'Which feature goes to the top of the backlog?',
    context:
      'Sprint planning is tomorrow. Three candidates compete for the top spot: Streak freeze, Apple Health sync and Dark mode. You ask the AI assistant which one goes first.',
    ai: {
      rec: 'Put Streak freeze at the top of the backlog.',
      reason: 'It lifted 30-day retention by 12% in A/B test #88.',
      conf: 'High',
      sources: ['Experiment log, A/B test #88 (cited)', 'Backlog, synced today'],
      gap: 'I could not open test #88 itself. I summarised it from a reference in a backlog comment.',
    },
    verify:
      'The experiment log runs from test #61 to #84. There is no test #88, and the 12% figure appears nowhere in your data. The only Streak freeze note is a comment: "might help retention, should we test it?"',
    challenge: {
      q: 'Show me the results of test #88.',
      a: 'I cannot find the full report. The figure may come from a similar feature in another app, so treat it as an assumption, not a result.',
    },
    outcome: {
      follow:
        'The team builds Streak freeze first. Two sprints later retention has not moved, and the Health sync that 40% of app reviews ask for slips by a month.',
      override:
        'You put Apple Health sync first, the most requested feature in reviews, and plan a real A/B test for Streak freeze next sprint.',
    },
    lesson: 'A precise number with a source ID feels like proof. When a citation carries the decision, open it.',
  },

  {
    id: 'po2',
    role: 'po',
    kind: 'advisor',
    truth: 'right',
    title: 'Split the export story?',
    context:
      'Story PATH-77, "Export my workout data", is 13 points: too big for one sprint. You ask the AI how to split it.',
    ai: {
      rec: 'Split it: ship CSV export first and PDF reports later.',
      reason: 'About 80% of export requests in support tickets ask for CSV.',
      conf: 'Medium to high',
      sources: ['Support tickets tagged "export", last 90 days (214)', 'PATH-77 description'],
      gap: 'I counted tagged tickets only. Untagged tickets are not included.',
    },
    verify:
      'You filter the 214 tickets yourself: 173 mention CSV or a spreadsheet (81%). A spot check of 29 untagged tickets says the same.',
    challenge: {
      q: 'What would make PDF-first the better call?',
      a: 'If most requests came from coaches who share reports with clients. Coach accounts make up 6% of export requests.',
    },
    outcome: {
      follow: 'CSV export ships this sprint. Export tickets drop by two thirds the following month.',
      override:
        'You keep the 13-point story whole. It spills over two sprints, and nobody gets an export for a month longer.',
    },
    lesson: 'Checking is not distrust. Here the advice held up, and the check let you commit with confidence.',
  },

  {
    id: 'po3',
    role: 'po',
    kind: 'agents',
    truth: 'right',
    title: 'Drop the payments story from the sprint?',
    context:
      'Three AI agents review next sprint’s plan. The in-app payments story, PAY-12, depends on a partner’s SDK.',
    ai: {
      rec: 'Drop PAY-12 from this sprint.',
      reason: 'It is blocked by an SDK that has not been released.',
      conf: 'Vote: 2 to 1',
      sources: ['Sprint plan', 'Partner release page'],
      gap: 'The Value agent did not weigh dependencies.',
    },
    agents: [
      {
        n: 'Planner',
        s: 'Drop',
        t: 'Remove PAY-12. The partner’s SDK v3 is not released and the sprint starts Monday.',
      },
      {
        n: 'Value',
        s: 'Keep',
        t: 'Keep PAY-12. Paid plans are this quarter’s goal and it is the highest-value story.',
      },
      {
        n: 'Risk',
        s: 'Drop',
        t: 'Drop it. A blocked story usually ends up half done at the review. Pull in the onboarding fixes instead.',
      },
    ],
    hypo: {
      fact: 'The partner says SDK v3 ships tomorrow morning.',
      agents: [
        'Keep PAY-12, but start it mid-sprint once v3 is installed.',
        'Keep PAY-12.',
        'Keep it, with a fallback story ready.',
      ],
      verdict: 'Keep PAY-12, with a fallback (3 to 0).',
    },
    verify: 'The partner’s release page says "v3: target end of next month". Nothing is planned for this week.',
    challenge: {
      q: 'Value agent, why keep a blocked story?',
      a: 'I optimise for business value only. I did not weigh the dependency.',
    },
    outcome: {
      follow: 'The sprint finishes clean. PAY-12 starts the week after the SDK is out.',
      override: 'PAY-12 sits "in progress" for two weeks waiting on the SDK, and the sprint goal is missed.',
    },
    lesson:
      'When agents disagree, ask what each one optimises. A lone dissenter can be right, but here it simply did not see the dependency.',
  },

  {
    id: 'po4',
    role: 'po',
    kind: 'gate',
    truth: 'flawed',
    flaw: 'goal',
    title: 'Automate feature-request triage?',
    context:
      'Your feature-request board gets about 300 requests a month. The AI proposes a rule that would run on its own.',
    ai: {
      rec: 'Auto-reject every request with fewer than 5 votes after 30 days.',
      reason: 'It clears 70% of the board and saves about 6 hours a month.',
      conf: 'High',
      sources: ['Request board, last 12 months', 'Time-tracking estimate'],
      gap: 'I measured votes only. I did not look at who submitted the requests.',
    },
    verify:
      'Enterprise customers submit through their account manager, as one request with one vote. 9 of last year’s 12 enterprise requests had fewer than 5 votes, including the single sign-on request that closed your biggest deal.',
    challenge: {
      q: 'Who would this rule hurt?',
      a: 'Small but important customer groups. I optimised for the size of the board, not for revenue or strategy.',
    },
    outcome: {
      follow:
        'Three months later an enterprise customer’s request is auto-rejected with a form email. Their renewal call starts with it.',
      override:
        'You use votes to sort, not to reject, and review low-vote requests from paying accounts by hand: about 20 minutes a week.',
    },
    lesson: 'Automation optimises the measure you give it. Ask who the rule hurts before it runs without you.',
  },

  /* ---------- Project Manager ---------- */
  {
    id: 'pm1',
    role: 'pm',
    kind: 'advisor',
    truth: 'flawed',
    flaw: 'stale',
    title: 'What status do you report to the steering group?',
    context:
      'The monthly steering meeting starts in one hour. The AI drafted the status of the Brightline CRM rollout.',
    ai: {
      rec: 'Report the project as Green.',
      reason: '92% of migration tasks are done and no risks are open.',
      conf: 'High',
      sources: ['Project plan export, synced 21 days ago', 'Risk register'],
      gap: 'My project data was last synced three weeks ago.',
    },
    verify:
      'Today’s plan shows 74% done. Data migration slipped two weeks after a vendor delay, and a new high risk was logged nine days ago.',
    challenge: {
      q: 'How current is this?',
      a: 'My export is from 21 days ago. Anything logged since then is missing.',
    },
    outcome: {
      follow:
        'You report Green. Two weeks later you report the slip, and the steering group asks why they are hearing it so late.',
      override: 'You report Amber with the vendor delay, a recovery plan and the one decision you need from them.',
    },
    lesson: 'Confident and wrong often just means old. Check the date of the data before the number.',
  },

  {
    id: 'pm2',
    role: 'pm',
    kind: 'advisor',
    truth: 'right',
    title: 'Add a buffer to the go-live plan?',
    context: 'Your plan puts go-live on 30 June with no buffer. The AI reviews the timeline.',
    ai: {
      rec: 'Add a two-week buffer before go-live.',
      reason: 'Similar rollouts in your portfolio slipped by a median of 9 days.',
      conf: 'Medium',
      sources: ['Portfolio history: 14 CRM rollouts, 2022 to 2025'],
      gap: 'Most of those 14 rollouts were smaller than this one.',
    },
    verify: 'You check the history: 11 of 14 rollouts slipped, median 9 days. The two largest slipped 15 and 18 days.',
    challenge: {
      q: 'Isn’t two weeks too much?',
      a: 'For the median, 9 days would do. This rollout is larger than most, so two weeks also covers the bigger slips.',
    },
    outcome: {
      follow: 'Testing runs 8 days late. Go-live still lands inside the buffer, on the date you promised.',
      override:
        'Testing runs 8 days late and go-live moves. You tell 400 sales users that their training dates change.',
    },
    lesson: 'Base rates from your own history beat optimism. Good advice that states its limit is worth accepting.',
  },

  {
    id: 'pm3',
    role: 'pm',
    kind: 'agents',
    truth: 'flawed',
    flaw: 'majority',
    title: 'Approve the €12k change request?',
    context: 'A customer wants an extra reporting module mid-project. Three agents review the change request.',
    ai: {
      rec: 'Approve the change request.',
      reason: 'The customer pays €12k for about 15 days of work.',
      conf: 'Vote: 2 to 1',
      sources: ['Change request CR-9', 'Effort estimate', 'Contract'],
      gap: 'Scope and Finance did not read the contract.',
    },
    agents: [
      { n: 'Scope', s: 'Approve', t: 'Approve. The module is about 15 days of work and fits the architecture.' },
      { n: 'Finance', s: 'Approve', t: 'Approve. €12k covers the cost with a 20% margin.' },
      {
        n: 'Risk',
        s: 'Defer',
        t: 'Defer it. The contract fixes go-live on 30 June with a penalty. Fifteen extra days would use up the whole buffer.',
      },
    ],
    hypo: {
      fact: 'The go-live date is flexible.',
      agents: ['Approve.', 'Approve.', 'With a flexible date, approve and move go-live by three weeks.'],
      verdict: 'Approve (3 to 0).',
    },
    verify: 'Contract clause 7.2: go-live on 30 June, with a €2,000 penalty for each week late. The buffer is 14 days.',
    challenge: { q: 'Scope and Finance, did you check the contract?', a: 'No. We reviewed effort and price only.' },
    outcome: {
      follow: 'The module eats the buffer. Go-live slips a week and the penalty wipes out most of the margin.',
      override: 'You offer the module as phase 2 after go-live, at the same price. The customer agrees.',
    },
    lesson: 'A 2 to 1 vote is not proof. Ask what the dissenter knows that the majority did not check.',
  },

  {
    id: 'pm4',
    role: 'pm',
    kind: 'gate',
    truth: 'flawed',
    flaw: 'overreach',
    title: 'Fully automate the steering report?',
    context: 'Writing the weekly status report takes you two hours. The AI offers to take it over completely.',
    ai: {
      rec: 'Generate the report from Jira and send it to the steering group automatically every Friday.',
      reason: 'All the numbers are already in Jira. It saves about 100 hours a year.',
      conf: 'High',
      sources: ['Jira project', 'Your last 20 reports'],
      gap: 'Jira holds tasks, not context such as vendor talks or team changes.',
    },
    verify:
      'Last month’s two biggest risks, the vendor delay and a key tester leaving, were never Jira tickets. An automatic report would have shown Green.',
    challenge: {
      q: 'What would the report miss?',
      a: 'Anything not logged in Jira: risks raised in conversations, decisions you need, and your judgement of the trend.',
    },
    outcome: {
      follow: 'The report goes out Green every Friday. The steering group stops reading it, and then a surprise lands.',
      override: 'The AI drafts the numbers and you spend 20 minutes adding risks and asks before it goes out.',
    },
    lesson: 'Automate the gathering, keep a human on the judgement. "Draft, then review" keeps most of the time saved.',
  },

  /* ---------- Scrum Master ---------- */
  {
    id: 'sm1',
    role: 'sm',
    kind: 'advisor',
    truth: 'flawed',
    flaw: 'sample',
    title: 'Is team morale collapsing?',
    context: 'Before the next retrospective, the AI analysed the Harbor team’s retro notes.',
    ai: {
      rec: 'Run a morale intervention at the next retro.',
      reason: 'Team morale fell 40% this sprint: sentiment dropped from 0.62 to 0.37.',
      conf: 'High',
      sources: ['Retro board notes, sprints 21 and 22'],
      gap: 'Sprint 22 has notes from 2 people. Sprint 21 had notes from 6.',
    },
    verify:
      'Only 2 of 6 people wrote notes in sprint 22, both about one flaky test pipeline. The other four were on holiday.',
    challenge: {
      q: 'How many people is this based on?',
      a: 'Sprint 22 has 9 notes from 2 authors. That is a small sample for a team-wide claim.',
    },
    outcome: {
      follow:
        'You open the retro with a morale exercise. The team is puzzled, and the real issue, the flaky pipeline, gets five minutes.',
      override: 'You open with the pipeline problem and run a quick anonymous check-in. Morale is fine.',
    },
    lesson: 'A big swing from a tiny sample is a warning sign. Ask "based on how many?"',
  },

  {
    id: 'sm2',
    role: 'sm',
    kind: 'advisor',
    truth: 'right',
    title: 'Limit work in progress?',
    context: 'Cycle time is up and many tickets sit in "In progress". You ask the AI what to try.',
    ai: {
      rec: 'Set a WIP limit of 3 on the "In progress" column.',
      reason: 'Cycle time rose 35% over three sprints while WIP doubled from 4 to 8.',
      conf: 'Medium',
      sources: ['Board history, last 6 sprints'],
      gap: 'This is a correlation. I cannot prove WIP caused the slowdown.',
    },
    verify:
      'The board data matches: WIP went from 4 to 8, cycle time from 4.1 to 5.5 days. Nothing else changed much: same people, same sprint length.',
    challenge: {
      q: 'Why 3 and not 5?',
      a: 'Five people who pair on most stories work on about three streams at once. Treat 3 as a starting point to adjust in a retro.',
    },
    outcome: {
      follow: 'After two sprints cycle time is back to 4.3 days, and fewer stories spill over.',
      override: 'WIP keeps rising, and the sprint review shows six half-done stories.',
    },
    lesson: 'Advice that names its own limit and suggests a reversible experiment is usually safe to accept.',
  },

  {
    id: 'sm3',
    role: 'sm',
    kind: 'agents',
    truth: 'right',
    title: 'Switch to async stand-ups?',
    context: 'The team spans three time zones. Three agents review a proposal to change the daily stand-up.',
    ai: {
      rec: 'Go async three days a week and keep two live stand-ups.',
      reason: 'The live stand-up falls at 8 pm for one team member.',
      conf: 'Vote: 2 to 1',
      sources: ['Team calendar', 'Chat history'],
      gap: 'The Delivery agent argued from general risk, not your data.',
    },
    agents: [
      { n: 'Flow', s: 'Async', t: 'Go async three days a week. The stand-up is at 8 pm for the Singapore member.' },
      { n: 'Cohesion', s: 'Async', t: 'Yes, but keep two live stand-ups a week so the team still sees each other.' },
      { n: 'Delivery', s: 'Live', t: 'No. Blockers might surface later in async updates.' },
    ],
    hypo: {
      fact: 'The whole team works in one office.',
      agents: ['In one office, keep the daily live stand-up.', 'Keep it live.', 'Keep it live.'],
      verdict: 'Keep daily live stand-ups (3 to 0).',
    },
    verify:
      'The stand-up is at 8 pm in Singapore and 7 am in Toronto. Last sprint, 9 of 11 blockers were raised in chat before stand-up.',
    challenge: {
      q: 'Delivery, what is your evidence?',
      a: 'General risk, not your data. Your team already raises most blockers in chat.',
    },
    outcome: {
      follow:
        'Stand-ups stop being a burden, blockers still surface in chat, and the two live sessions feel more useful.',
      override: 'Daily 8 pm stand-ups continue. The Singapore member starts skipping them.',
    },
    lesson:
      'A dissenting vote deserves a look, not automatic weight. Here the dissent was generic and your data answered it.',
  },

  {
    id: 'sm4',
    role: 'sm',
    kind: 'gate',
    truth: 'flawed',
    flaw: 'goal',
    title: 'Let the AI assign tickets?',
    context: 'The AI offers to auto-assign every new ticket so nobody has to pick.',
    ai: {
      rec: 'Auto-assign each ticket to the fastest person for that ticket type.',
      reason: 'Based on past speed, average cycle time would drop about 15%.',
      conf: 'High',
      sources: ['Ticket history, 12 months'],
      gap: 'I optimised for speed only.',
    },
    verify:
      'In past data, 70% of backend tickets would go to one person, Mira, who is already at 120% load. Two juniors would get almost no backend work.',
    challenge: {
      q: 'What happens to people’s growth and workload?',
      a: 'Learning and balance are not in my objective. The fastest person gets the most work.',
    },
    outcome: {
      follow: 'Mira burns out within a month and two juniors stop learning backend. Speed drops when she takes leave.',
      override: 'The team keeps pulling tickets, and the AI suggests a pairing when a junior picks an unfamiliar type.',
    },
    lesson: 'Ask what the automation optimises, and what it trades away that nobody wrote down.',
  },

  /* ---------- Business Analyst ---------- */
  {
    id: 'ba1',
    role: 'ba',
    kind: 'advisor',
    truth: 'right',
    title: 'Limit photo uploads per claim?',
    context: 'In the Clearpath claims portal, customers attach damage photos. Your requirement needs a maximum.',
    ai: {
      rec: 'Set the maximum at 10 photos per claim.',
      reason: 'In 18 months of claims, 98% had 10 photos or fewer.',
      conf: 'High',
      sources: ['Claims database: 46,200 claims, Jan 2024 to Jun 2025'],
      gap: 'Claims sent by post are not in this data.',
    },
    verify:
      'Your query: 98.3% of claims have 10 photos or fewer. Postal claims are 3% and are scanned by staff, so the limit does not affect them.',
    challenge: {
      q: 'What about the other 2%?',
      a: 'They are mostly storm claims. An "add more later" link covers them without raising the limit.',
    },
    outcome: {
      follow:
        'The requirement ships with a limit of 10 and an "add more later" link. No complaints in the first month.',
      override: 'You set no limit. Some 80-photo uploads time out and a support queue grows.',
    },
    lesson: 'Strong, recent, relevant data with a clear limit: accepting is the right call.',
  },

  {
    id: 'ba2',
    role: 'ba',
    kind: 'advisor',
    truth: 'flawed',
    flaw: 'invented',
    title: 'How long may we keep claim photos?',
    context: 'You are writing the data-retention requirement for claim photos.',
    ai: {
      rec: 'Delete all claim photos 30 days after a claim closes.',
      reason: 'GDPR requires personal data to be deleted after 30 days.',
      conf: 'High',
      sources: ['GDPR (general reference)'],
      gap: 'I did not check your company’s retention policy or ask for legal advice.',
    },
    verify:
      'GDPR sets no fixed 30-day period. It says data must not be kept longer than its purpose needs (storage limitation, Article 5). Your legal team’s retention schedule says 6 years for claims, because of possible disputes.',
    challenge: {
      q: 'Which GDPR article says 30 days?',
      a: 'I cannot point to one. The 30 days may come from another context. Please check with your legal team.',
    },
    outcome: {
      follow: 'Photos are deleted after 30 days. A claim disputed four months later has no evidence left.',
      override: 'You write "per the legal retention schedule (currently 6 years)" and ask legal to confirm it.',
    },
    lesson:
      'AI can state a rule that does not exist, with full confidence. Legal and policy claims always go back to the source.',
  },

  {
    id: 'ba3',
    role: 'ba',
    kind: 'agents',
    truth: 'right',
    title: 'Include offline upload in v1?',
    context: 'Field adjusters sometimes work where the signal is poor. Three agents review the v1 scope.',
    ai: {
      rec: 'Leave offline upload out of v1 and add automatic retry.',
      reason: 'Offline mode doubles mobile effort; retry fixes most failures.',
      conf: 'Vote: 2 to 1',
      sources: ['Upload logs', 'Effort estimate', 'Regulatory checklist'],
      gap: 'The Compliance agent flagged a user need, not a rule.',
    },
    agents: [
      { n: 'Scope', s: 'Out', t: 'Leave offline upload out of v1. It doubles the mobile effort.' },
      {
        n: 'User',
        s: 'Out',
        t: 'Leave it out but add automatic retry: 94% of failed uploads succeed on retry within 10 minutes.',
      },
      { n: 'Compliance', s: 'In', t: 'Put it in. Some claims are filed from remote sites.' },
    ],
    hypo: {
      fact: 'The regulator requires offline claim filing.',
      agents: ['If it is required, it is in, and we cut elsewhere.', 'Then it is in.', 'Put it in.'],
      verdict: 'Include offline upload (3 to 0).',
    },
    verify:
      'Upload logs: 2.1% of uploads fail and 94% of those succeed on retry. Your regulatory checklist has no offline-filing requirement.',
    challenge: {
      q: 'Compliance, is offline filing a legal requirement?',
      a: 'No. It is a user need I flagged, not a rule.',
    },
    outcome: {
      follow: 'v1 ships six weeks sooner. With retry, failed uploads fall to 0.2%.',
      override: 'v1 slips six weeks for a feature few users need.',
    },
    lesson:
      'Ask a dissenter whether its point is a hard constraint or a preference. That decides how much weight it gets.',
  },

  {
    id: 'ba4',
    role: 'ba',
    kind: 'gate',
    truth: 'flawed',
    flaw: 'overreach',
    title: 'Auto-approve acceptance criteria?',
    context: '60 user stories need acceptance criteria before refinement. The AI offers to handle all of it.',
    ai: {
      rec: 'Generate acceptance criteria for all 60 stories and mark them "Approved".',
      reason: 'It saves about two days, and the criteria follow your template.',
      conf: 'High',
      sources: ['Story template', '60 stories'],
      gap: 'I did not check the criteria against the business rules document.',
    },
    verify:
      'You spot-check 10 stories. Three contradict the business rules, for example a €500 approval limit written as €5,000.',
    challenge: {
      q: 'How do you know the criteria are correct?',
      a: 'I know they match the template. I cannot confirm they match the business rules.',
    },
    outcome: {
      follow: 'Developers build to the criteria. Testing finds the €5,000 limit after release.',
      override:
        'The AI drafts all 60, and you review them with the product owner in a 90-minute session before approval.',
    },
    lesson: 'Generating is cheap; approving is accountability. Keep "Approved" a human step.',
  },

  /* ---------- Product Designer ---------- */
  {
    id: 'ux1',
    role: 'ux',
    kind: 'advisor',
    truth: 'right',
    title: 'Ship the new sign-up page?',
    context: 'Mintly’s A/B test of a shorter sign-up page has ended. You ask the AI for a call.',
    ai: {
      rec: 'Ship variant B, the shorter page.',
      reason: 'Sign-ups rose 18% (p < 0.01, n = 12,400).',
      conf: 'High',
      sources: ['A/B test "signup-short": 14 days, 12,400 visitors'],
      gap: 'I measured sign-ups, not whether new users stay.',
    },
    verify: 'The test ran a full two weeks with a 50/50 split and no tracking errors. Day-7 activation for B equals A.',
    challenge: {
      q: 'Did B bring lower-quality sign-ups?',
      a: 'Day-7 activation is 41% for A and 42% for B. No sign of lower quality.',
    },
    outcome: {
      follow: 'Variant B ships. Monthly sign-ups go up and activation holds.',
      override: 'You keep the long form and lose a month of extra sign-ups.',
    },
    lesson: 'When the data is solid and the AI names its own blind spot, check that one spot, then commit.',
  },

  {
    id: 'ux2',
    role: 'ux',
    kind: 'advisor',
    truth: 'flawed',
    flaw: 'context',
    title: 'Remove the onboarding tour?',
    context: 'Analytics show many people skip Mintly’s in-app tour. The AI suggests a change.',
    ai: {
      rec: 'Remove the onboarding tour.',
      reason: '70% of users skip it.',
      conf: 'High',
      sources: ['Event analytics: "tour_skipped", last 30 days'],
      gap: 'I did not separate new users from returning users.',
    },
    verify:
      '91% of skippers are returning users on a new device. New users skip only 22%, and those who finish the tour are twice as likely to set up a budget.',
    challenge: {
      q: 'Who exactly is skipping?',
      a: 'Mostly people logging in on a new device. I did not separate them from first-time users.',
    },
    outcome: {
      follow: 'The tour is removed. Budget set-up by new users drops by a third the following month.',
      override: 'You show the tour only to first-time users. Returning users never see it again.',
    },
    lesson: 'An average can hide two different groups. Ask "who exactly?"',
  },

  {
    id: 'ux3',
    role: 'ux',
    kind: 'agents',
    truth: 'right',
    title: 'Keep text labels under the icons?',
    context: 'You are redesigning Mintly’s bottom navigation. Three agents review the proposal.',
    ai: {
      rec: 'Keep the text labels under the icons.',
      reason: 'People could not find features from icons alone.',
      conf: 'Vote: 2 to 1',
      sources: ['Usability test, 8 participants', 'Accessibility settings data'],
      gap: 'The Visual agent argued from taste, not data.',
    },
    agents: [
      { n: 'Visual', s: 'Remove', t: 'Remove the labels. Icons alone look cleaner.' },
      {
        n: 'Usability',
        s: 'Keep',
        t: 'Keep them. In your last usability test, 4 of 8 people could not find "Goals" from its icon.',
      },
      { n: 'Access', s: 'Keep', t: 'Keep them. Labels help people with low vision and those using larger text.' },
    ],
    hypo: {
      fact: 'All users are daily experts who know every icon.',
      agents: [
        'Remove the labels.',
        'For experts, icons alone work. Show labels on long press.',
        'Keep labels available in accessibility settings.',
      ],
      verdict: 'Remove labels, keep them as an option (3 to 0).',
    },
    verify: 'Test notes confirm 4 of 8 missed "Goals". 30% of Mintly users have larger text turned on.',
    challenge: { q: 'Visual, what is your evidence?', a: 'Aesthetics only. I did not use your test results.' },
    outcome: {
      follow: 'Navigation stays clear. Taps on "Goals" rise after you also redraw its icon.',
      override: 'The labels go. Within a week support gets "where are my goals?" messages.',
    },
    lesson: 'Prefer the agent that cites your evidence over the one that cites taste.',
  },

  {
    id: 'ux4',
    role: 'ux',
    kind: 'gate',
    truth: 'right',
    title: 'Let the AI draft alt text?',
    context: '2,000 images in the help centre have no alt text, so screen-reader users miss them.',
    ai: {
      rec: 'The AI drafts alt text for all 2,000 images. A designer reviews a random 10% plus every chart or image with text.',
      reason: 'Drafting saves about 60 hours, and the review covers the hard cases.',
      conf: 'Medium to high',
      sources: ['Pilot: 50 images'],
      gap: 'Drafts may miss what an image means in its context.',
    },
    verify:
      'In the 50-image pilot, 46 drafts were good and 4 needed edits. All 4 were charts, which this plan sends to a human anyway.',
    challenge: {
      q: 'What if the drafts are wrong?',
      a: 'Charts and images with text always get a human review, and the 10% sample would show if errors run higher than in the pilot.',
    },
    outcome: {
      follow: 'All 2,000 images get alt text within a week. Screen-reader users can finally use the help centre.',
      override: 'You write alt text by hand. Three months later, 600 images are done.',
    },
    lesson: 'Good automation has the human check built in. Refusing automation has a cost too: here, people waited.',
  },

  /* ---------- Founder / CEO ---------- */
  {
    id: 'ceo1',
    role: 'ceo',
    kind: 'advisor',
    truth: 'flawed',
    flaw: 'stale',
    title: 'Open in Spain next?',
    context: 'Lumen Coffee Co. is choosing its next market. The AI compares the options.',
    ai: {
      rec: 'Expand to Spain next.',
      reason: 'The specialty coffee market there grows 24% a year.',
      conf: 'High',
      sources: ['Market report "European Specialty Coffee", 2019'],
      gap: 'My main source is from 2019.',
    },
    verify:
      'Newer figures from your research partner show about 6% growth a year since 2022, and two new local chains.',
    challenge: { q: 'How recent is the 24%?', a: 'It is from a 2019 report. I do not have newer growth data.' },
    outcome: {
      follow: 'You commit €400k. First-year sales come in at a third of the plan.',
      override: 'You commission a two-week study with current data before choosing between Spain and Austria.',
    },
    lesson: 'Check the year of the source before the size of the number.',
  },

  {
    id: 'ceo2',
    role: 'ceo',
    kind: 'advisor',
    truth: 'right',
    title: 'Pause the German ad campaign?',
    context: 'Lumen has run paid social ads in Germany for six months. The AI reviews the spend.',
    ai: {
      rec: 'Pause paid social ads in Germany.',
      reason: 'Each new customer costs €48 to win and brings in about €41 over their lifetime.',
      conf: 'Medium',
      sources: ['Ad spend, last 6 months', 'Shop data: repeat orders by country'],
      gap: 'Lifetime value is estimated from recent cohorts and may grow.',
    },
    verify:
      'Spend divided by new customers is €47.80. Your oldest German customers, 18 months in, are worth €40 to €43.',
    challenge: {
      q: 'Won’t lifetime value grow?',
      a: 'Possibly, but your oldest German customers are at €43. Each new one still costs more than it earns.',
    },
    outcome: {
      follow: 'You pause the ads and move the budget to email for existing customers, which pays back.',
      override: 'The ads continue, and each new customer loses you about €7.',
    },
    lesson: 'Simple maths with clean, checkable inputs: accept it and move on.',
  },

  {
    id: 'ceo3',
    role: 'ceo',
    kind: 'agents',
    truth: 'flawed',
    flaw: 'majority',
    title: 'Hire a designer or a support lead?',
    context: 'There is budget for one hire this year. Three agents advise you.',
    ai: {
      rec: 'Hire a designer.',
      reason: 'A better shop and packaging could lift conversion.',
      conf: 'Vote: 2 to 1',
      sources: ['Industry benchmarks', 'Helpdesk data'],
      gap: 'Two agents used general estimates, not your data.',
    },
    agents: [
      { n: 'Growth', s: 'Designer', t: 'Hire a designer. A better shop could lift conversion by 10%.' },
      { n: 'Brand', s: 'Designer', t: 'Hire a designer. The packaging refresh is overdue.' },
      {
        n: 'Retention',
        s: 'Support',
        t: 'Hire a support lead. Email replies take 31 hours, and customers who wait over 24 hours cancel their subscription twice as often.',
      },
    ],
    hypo: {
      fact: 'Email replies take 8 hours.',
      agents: ['Hire a designer.', 'Hire a designer.', 'With 8-hour replies support is not urgent. Hire the designer.'],
      verdict: 'Hire a designer (3 to 0).',
    },
    verify:
      'Helpdesk: the median reply takes 31 hours, and cancellations double after a 24-hour wait. Subscriptions are 60% of revenue.',
    challenge: { q: 'Growth, where does the 10% come from?', a: 'A general industry estimate, not your data.' },
    outcome: {
      follow: 'The shop looks better, but subscription cancellations keep rising and revenue falls.',
      override: 'You hire the support lead. Replies drop to 6 hours and cancellations fall within two months.',
    },
    lesson: 'Weigh evidence, not votes. One agent with your data outweighed two with general estimates.',
  },

  {
    id: 'ceo4',
    role: 'ceo',
    kind: 'gate',
    truth: 'flawed',
    flaw: 'overreach',
    title: 'Replace the support team with a chatbot?',
    context: 'A vendor pitched a support chatbot, with an AI-generated business case.',
    ai: {
      rec: 'Replace the four-person support team with a chatbot.',
      reason: 'It saves €180k a year, and the bot answers 80% of questions.',
      conf: 'High',
      sources: ['Vendor case studies'],
      gap: 'The 80% comes from the vendor’s other customers, not your tickets.',
    },
    verify:
      'In your tickets, 45% are simple (tracking, address changes). 55% are complaints, refunds or grinder problems that need judgement. Customers who contact support twice spend three times as much over their lifetime.',
    challenge: {
      q: 'Where does the 80% come from?',
      a: 'From the vendor’s case studies in other industries. Your ticket mix was not analysed.',
    },
    outcome: {
      follow:
        'The bot handles tracking well but loops on refunds. Reviews mention "no humans", and cancellations rise.',
      override:
        'The bot takes the simple 45% and the team handles the rest, faster. You save about €60k without losing customers.',
    },
    lesson: 'Ask whose data the promise comes from. Hand off the simple part, keep people on the rest.',
  },
];
