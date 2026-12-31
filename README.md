# Override

A short game about working with AI. An AI advises you on four work decisions. Some advice is sound, some has a hidden flaw. Your job is to decide when to follow it.

**[Play it live](https://elpiro.design/lab/override/)**

![Override: a case with the situation, the AI's advice, two ways to check it and the decision buttons](docs/screenshot.png)

## The problem

AI sounds just as sure when it is wrong. People who use automated advice tend to follow it without checking, or ignore it out of habit. Both are costly.

## Who it is for

People who get AI advice at work, and teams that want to practise judging it. There are six roles, such as Product Owner, Scrum Master and Product Designer, each with four cases.

## How it works

1. Pick a role and read the situation.
2. Read the AI's advice. It comes from one assistant, a panel of three agents, or an offer to automate a task.
3. Verify the claim, challenge the AI, or decide straight away.
4. See what happened, what the other choice would have led to, and which warning sign to look for.
5. Get a Trust Profile that shows whether you trusted the AI too much, too little or about right.

## Key decisions

| Decision | Why | Trade-off |
| --- | --- | --- |
| Scripted cases instead of a live model | Every flaw is deliberate, so every outcome can be explained | Cases don't change between rounds |
| Bare and transparent advice | Players see how much sources, confidence and stated gaps help | The two styles are simplified |
| Sound and flawed advice in every role | Rejecting everything is not a winning strategy | Players can guess that a flaw is coming |
| Checking is optional | Knowing when to check is the skill | Some players will skip it |
| Nothing is stored | No accounts and no personal data | Reloading starts over |

## Limits

- Each case has one intended answer. Real decisions are messier.
- Four decisions are a snapshot, not a measure of skill.
- All companies, people and numbers are fictional.
- I have no user data to report.

## What I would test next

Whether players check more often in a second round, and whether they can name the warning sign without help.

## Built with

Plain HTML, CSS and JavaScript, no framework and no dependencies. I built it with AI assistance (Claude Code): I set the problem, scope and limits, and reviewed the result.

## Run it

Open `index.html` in a browser. To run the content checks you need Node.js 20 or newer:

```sh
npm test
```

The checks confirm that every case can be verified, decided and explained, and that every role mixes sound and flawed advice.

## Copyright

© 2026 Ellie Piroozi. All rights reserved. The code is here to read and review; please [ask me](https://elpiro.design/contact/) before reusing it. Fonts and icons keep their own licences, see [THIRD_PARTY.md](THIRD_PARTY.md).

---

Made by [Ellie Piroozi](https://elpiro.design). Looking for (AI) Product Manager, Product Owner, AI Enablement or Scrum Master roles. [LinkedIn](https://www.linkedin.com/in/elnaz-piroozi-elliep007)
