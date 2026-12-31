/* Override: a scripted game about judging AI advice. One frame, one step per slide. No AI calls. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s =>
    String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ico = id => `<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const KIND = { advisor: 'AI advisor', agents: 'Agent panel', gate: 'Automation proposal' };
  const MIXED = {
    id: 'mix',
    ico: 'Mix',
    name: 'Mixed round',
    org: 'One case from every role',
    d: 'Six cases across all six roles.',
  };

  let S = null; // round state
  let step = { t: 'guide' };
  let resume = null; // where to return after opening the guide mid-round

  const TIPS = {
    checkfirst:
      'Checking is optional. If you are unsure about the advice, Verify or Challenge it to see more facts before you decide. You can also decide straight away.',
    verify:
      'You look at your own data (for example the experiment log or the contract) to see whether the AI’s claim holds.',
    challenge:
      'You ask the AI one pointed question and read its answer. The AI may admit a weakness or back itself up with evidence.',
    decide:
      'Accept means you do what the AI suggests. Override means you reject it and make your own call. You can change your decision later with Back.',
    gate: 'Automate as proposed means the task runs without a person checking each time. Keep a human in the loop means a person still reviews the work.',
    jump: 'Skip this case without deciding. It will not count in your profile, and you can come back to it with Back.',
    bare: 'Bare advice: only a recommendation and one reason, like most AI tools give you.',
    open: 'Transparent advice: besides the recommendation, the AI shows how confident it is, which sources it used (with dates) and what it did not check. The last line is often where a flaw hides.',
    advisor: 'One AI assistant gives you a recommendation for this decision.',
    agents:
      'Three AI agents, each focused on one thing (such as value or risk), vote on the decision. The majority wins the vote, but the minority may know something the others missed.',
    gateKind:
      'The AI proposes to automate part of the work so it runs on its own, without a person checking each result.',
    whatif:
      'Changes one fact to show how the panel’s vote would change. Only for exploring: your decision is judged on the real facts.',
    outcome: 'What your decision led to in this fictional scenario, and what the other choice would have led to.',
    signal: 'A warning sign you can look for in real AI advice at work.',
    beforeafter:
      'The same advice shown both ways, so you can see how much the extra details (confidence, sources, gaps) help.',
    profile:
      'A summary of how you trusted the AI in this round. Only the cases you decided count, not the ones you jumped.',
    grid: 'Each decision goes in one box: was the AI right or flawed, and did you follow or override it? The coloured boxes are good calls.',
    roles:
      'Each role has its own fictional company and four decisions from that job. Mixed round gives you one case from every role.',
  };
  let tipSeq = 0; // never reset: every ? button keeps a unique id
  const tip = (key, label) => {
    const id = 'tip' + ++tipSeq;
    return `<span class="tipw"><button type="button" class="qm" aria-expanded="false" aria-controls="${id}"><span aria-hidden="true">?</span><span class="vh">What is ${esc(label)}?</span></button><span class="bubble" id="${id}" role="note" hidden>${esc(TIPS[key])}</span></span>`;
  };
  let toastTimer;

  function toast(msg) {
    const slot = $('#toast-slot');
    clearTimeout(toastTimer);
    slot.innerHTML = `<div class="toast" role="status"><span>${esc(msg)}</span></div>`;
    toastTimer = setTimeout(() => {
      slot.innerHTML = '';
    }, 2400);
  }
  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const roleOf = id => ROLES.find(r => r.id === id);
  const labels = c =>
    c.kind === 'gate'
      ? { follow: 'Automate as proposed', override: 'Keep a human in the loop' }
      : { follow: 'Accept the advice', override: 'Override it' };

  /* ---------- Stage navigation: one frame, one step per slide ---------- */
  function go(next, dir = 1) {
    step = next;
    const slide = $('#slide');
    renderStep();
    slide.classList.remove('in-fwd', 'in-back');
    void slide.offsetWidth;
    if (!RM()) slide.classList.add(dir > 0 ? 'in-fwd' : 'in-back');
    const stage = $('#stage'),
      top = stage.getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * 0.6)
      stage.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
    const h = $('#slide [data-focus]');
    if (h) setTimeout(() => h.focus({ preventScroll: true }), 30);
  }
  const after = i => (S.results[i] ? { t: 'reveal', i } : { t: 'case', i });
  function back() {
    if (step.t === 'role') go({ t: 'guide' }, -1);
    else if (step.t === 'guide' && resume) {
      const r = resume;
      resume = null;
      go(r, 1);
    } else if (step.t === 'case') go(step.i === 0 ? { t: 'role' } : after(step.i - 1), -1);
    else if (step.t === 'reveal') go({ t: 'case', i: step.i }, -1);
    else if (step.t === 'profile') go(after(S.cases.length - 1), -1);
  }
  function jump() {
    S.skipped[step.i] = true;
    delete S.results[step.i];
    go(step.i < S.cases.length - 1 ? { t: 'case', i: step.i + 1 } : { t: 'profile' }, 1);
  }

  function renderBar() {
    const b = $('#back');
    b.disabled = step.t === 'guide' && !resume;
    b.querySelector('span').textContent =
      step.t === 'guide' && resume
        ? 'Back to the game'
        : step.t === 'reveal'
          ? 'Back: change my decision'
          : step.t === 'case' && step.i === 0
            ? 'Back: roles'
            : step.t === 'role'
              ? 'Back: guide'
              : 'Back';
    const st = $('#stage-step'),
      dots = $('#dots'),
      jb = $('#bar-jump'),
      gb = $('#guide-btn');
    gb.hidden = step.t === 'guide';
    if (step.t === 'guide' || step.t === 'role' || !S) {
      st.textContent = step.t === 'guide' ? 'Step 1 of 3 · Guide' : 'Step 2 of 3 · Choose your role';
      dots.innerHTML = '';
      jb.hidden = true;
      return;
    }
    const n = S.cases.length;
    st.textContent =
      step.t === 'case'
        ? `Step 3 of 3 · Case ${step.i + 1} of ${n}`
        : step.t === 'reveal'
          ? `Step 3 of 3 · Case ${step.i + 1} of ${n} · Outcome`
          : 'Your Trust Profile';
    dots.innerHTML = S.cases
      .map((x, k) => {
        const res = S.results[k],
          cur = (step.t === 'case' || step.t === 'reveal') && step.i === k;
        const sk = !res && S.skipped[k];
        return `<li class="${cur ? 'now' : ''} ${res ? (res.correct ? 'ok' : 'no') : sk ? 'jumped' : ''}"><span class="vh">Case ${k + 1}${res ? (res.correct ? ', good call' : ', missed') : sk ? ', jumped' : ''}${cur ? ', current' : ''}</span></li>`;
      })
      .join('');
    jb.hidden = step.t !== 'case';
    if (step.t === 'case')
      jb.querySelector('span').textContent = step.i < n - 1 ? 'Jump to the next case' : 'Jump to the results';
  }

  function renderStep() {
    renderBar();
    const s = $('#slide');
    if (step.t === 'guide') s.innerHTML = guideSlide();
    else if (step.t === 'role') s.innerHTML = roleSlide();
    else if (step.t === 'case') s.innerHTML = caseSlide(step.i);
    else if (step.t === 'reveal') s.innerHTML = revealSlide(step.i);
    else s.innerHTML = profileSlide();
    wire();
  }

  /* ---------- Slide 0: guide ---------- */
  function guideSlide() {
    const row = (icon, name, what) =>
      `<li><span class="mv">${ico(icon)}</span><span><b>${name}</b> ${what}</span></li>`;
    return `<div class="guide">
    <h3 data-focus tabindex="-1">How to play, in one minute</h3>
    <ol class="g-steps">
      <li><b>Pick a role.</b> You get four work decisions from that job, at a fictional company.</li>
      <li><b>Read the AI’s advice.</b> It comes from one AI assistant, a panel of three AI agents, or an offer to automate a task.</li>
      <li><b>Decide.</b> Follow the advice or override it. If you are unsure, check it first.</li>
      <li><b>See what happened.</b> After each decision you see the outcome and a lesson. At the end you get your Trust Profile.</li>
    </ol>
    <div class="g-grid">
      <div class="g-box">
        <p class="g-h">Your buttons</p>
        <ul class="g-moves">
          ${row('check', 'Accept', 'Follow the AI’s advice as it is.')}
          ${row('x', 'Override', 'Reject the advice and make your own call.')}
          ${row('search', 'Verify', 'Check the AI’s claim against your own data.')}
          ${row('chat', 'Challenge', 'Ask the AI one question about its advice.')}
          ${row('skip', 'Jump', 'Skip a case. It will not count.')}
          ${row('left', 'Back', 'Return to the step before, for example to change a decision.')}
        </ul>
        <p class="small-note">In automation cases, Accept reads “Automate as proposed” and Override reads “Keep a human in the loop”.</p>
      </div>
      <div class="g-box g-time">
        <p class="g-h">${ico('search')} Is checking required?</p>
        <p>No. Verify and Challenge are optional. Use them when you are unsure: they show you more facts before you decide. Good players check the advice that matters most, and follow sound advice without delay.</p>
        <p class="g-h g-h2">When is a decision “good”?</p>
        <p>When the AI was right and you followed it, or when it was flawed and you overrode it. About half the advice has a hidden flaw.</p>
      </div>
    </div>
    <div class="next-row"><button type="button" class="btn btn-primary" id="to-roles">Got it, choose my role${ico('arrow')}</button></div>
  </div>`;
  }

  /* ---------- Slide 1: role ---------- */
  function roleSlide() {
    const card =
      r => `<button type="button" class="mode${r.id === 'mix' ? ' mode-wide' : ''}" data-role="${r.id}" aria-pressed="${!!S && S.role === r.id}">
    <span class="role-ico" aria-hidden="true">${esc(r.ico)}</span><b>${esc(r.name)}</b><span class="d">${esc(r.org)}. ${esc(r.d)}</span>
    <span class="cnt">${r.id === 'mix' ? '6 cases' : '4 cases'}</span></button>`;
    return `<div class="sl-role">
    <div class="sl-intro">
      <h3 data-focus tabindex="-1">Choose your role ${tip('roles', 'a role')}</h3>
      <p>Pick the job closest to yours. The game starts right after you choose.</p>
    </div>
    <div class="roles" role="group" aria-label="Roles">${ROLES.map(card).join('')}${card(MIXED)}</div>
  </div>`;
  }
  function start(roleId) {
    let cases;
    if (roleId === 'mix') {
      const kinds = shuffle(['advisor', 'advisor', 'agents', 'gate', 'advisor', 'agents']);
      cases = shuffle(ROLES).map((r, k) => {
        const pool = CASES.filter(c => c.role === r.id && c.kind === kinds[k]);
        return pool[Math.floor(Math.random() * pool.length)];
      });
    } else cases = CASES.filter(c => c.role === roleId);
    const startBare = Math.random() < 0.5;
    S = {
      role: roleId,
      cases,
      styles: cases.map((c, k) => ((k % 2 === 0) === startBare ? 'bare' : 'open')),
      results: [],
      skipped: [],
      st: cases.map(() => ({ verified: false, challenged: false, hypo: false })),
    };
    go({ t: 'case', i: 0 }, 1);
  }

  /* ---------- Slide 2: case ---------- */
  function aiCard(c, style, slim, hypo) {
    const open = style === 'open';
    let h = `<div class="ai ${open ? 'open' : 'bare'}">
    <div class="ai-top"><span class="ai-dot" aria-hidden="true"></span><span>${c.kind === 'agents' ? 'Panel verdict' : c.kind === 'gate' ? 'AI proposes' : 'AI recommends'}</span>
      <span class="chip-w"><span class="style-chip">${open ? 'Transparent advice' : 'Bare advice'}</span>${slim ? '' : tip(open ? 'open' : 'bare', open ? 'transparent advice' : 'bare advice')}</span></div>
    <p class="rec">${esc(c.ai.rec)}${c.kind === 'agents' ? ` <span class="vote">${esc(c.ai.conf.replace('Vote: ', ''))}</span>` : ''}</p>
    <p class="why">${esc(c.ai.reason)}</p>`;
    if (open)
      h += `<dl class="meta">
      ${c.kind === 'agents' ? '' : `<div><dt>Confidence</dt><dd>${esc(c.ai.conf)}</dd></div>`}
      <div><dt>Sources</dt><dd><ul>${c.ai.sources.map(s => `<li>${esc(s)}</li>`).join('')}</ul></dd></div>
      <div class="gap"><dt>What I didn’t check</dt><dd>${esc(c.ai.gap)}</dd></div></dl>`;
    if (c.kind === 'agents' && !slim) {
      h += `<ul class="agents">${c.agents
        .map(
          (a, k) => `<li class="agent">
      <span class="ag-n">${esc(a.n)} agent</span><span class="stance s${c.agents.filter(x => x.s === a.s).length > 1 ? 'm' : 'd'}">${esc(a.s)}</span>
      ${open ? `<span class="ag-t">${esc(a.t)}</span>` : ''}
      ${hypo ? `<span class="ag-h"><b>What if:</b> ${esc(c.hypo.agents[k])}</span>` : ''}</li>`,
        )
        .join('')}</ul>`;
      if (!open)
        h += `<p class="bare-note">Bare mode shows only each agent’s vote. Verify or challenge to see why.</p>`;
    }
    return h + '</div>';
  }
  function caseSlide(i) {
    const c = S.cases[i],
      style = S.styles[i],
      cur = S.st[i],
      L = labels(c),
      prev = S.results[i];
    return `<div class="case">
    <div class="case-main">
      <p class="part"><span>1</span>The situation</p>
      <p class="case-of">${KIND[c.kind]} ${tip(c.kind === 'gate' ? 'gateKind' : c.kind, KIND[c.kind])} · ${esc(roleOf(c.role).org)}</p>
      <h3 class="case-h" data-focus tabindex="-1">${esc(c.title)}</h3>
      <p class="ctx">${esc(c.context)}</p>
      <p class="part"><span>2</span>The AI’s advice</p>
      ${aiCard(c, style, false, cur.hypo)}
      ${
        c.kind === 'agents'
          ? `<div class="hypo">
        <button type="button" class="link-btn" id="hypo" aria-expanded="${cur.hypo}">${ico('flip')} ${cur.hypo ? 'Back to the real facts' : 'What if…? Test a hypothetical fact'}</button>${tip('whatif', 'What if')}
        ${cur.hypo ? `<div class="hypo-box"><p><span class="tag-h">Hypothetical</span> ${esc(c.hypo.fact)}</p><p>The panel would say: <b>${esc(c.hypo.verdict)}</b></p><p class="small-note">This only shows how sensitive the vote is. Decide on the real facts.</p></div>` : ''}
      </div>`
          : ''
      }
    </div>
    <div class="case-side">
      <p class="part"><span>3</span>Check it first? <em>Optional</em>${tip('checkfirst', 'checking')}</p>
      <div class="tools">
        <div class="tool-w"><button type="button" class="tool" id="verify" ${cur.verified ? 'disabled' : ''} aria-pressed="${cur.verified}">${ico('search')}<span><b>${cur.verified ? 'Verified' : 'Verify'}</b><small>Check the claim against your own data</small></span></button>${tip('verify', 'Verify')}</div>
        <div class="tool-w"><button type="button" class="tool" id="challenge" ${cur.challenged ? 'disabled' : ''} aria-pressed="${cur.challenged}">${ico('chat')}<span><b>${cur.challenged ? 'Challenged' : 'Challenge'}</b><small>Ask the AI one question about it</small></span></button>${tip('challenge', 'Challenge')}</div>
      </div>
      <div id="finds">
        ${cur.verified ? `<div class="find" id="find-verify" tabindex="-1"><span class="fl">${ico('search')} Your data says</span><p>${esc(c.verify)}</p></div>` : ''}
        ${cur.challenged ? `<div class="find" id="find-challenge" tabindex="-1"><span class="fl">${ico('chat')} You asked</span><p class="q">“${esc(c.challenge.q)}”</p><span class="fl">AI answers</span><p>${esc(c.challenge.a)}</p></div>` : ''}
      </div>
      <p class="part"><span>4</span>Your decision${tip(c.kind === 'gate' ? 'gate' : 'decide', 'the decision buttons')}</p>
      ${prev ? `<p class="small-note">You chose “${esc(L[prev.choice])}”. Pick again to change it.</p>` : ''}
      <div class="decide" role="group" aria-label="Your decision">
        <button type="button" class="btn btn-primary dec" data-c="follow" aria-pressed="${prev ? prev.choice === 'follow' : false}">${ico('check')}<span>${L.follow}</span></button>
        <button type="button" class="btn dec" data-c="override" aria-pressed="${prev ? prev.choice === 'override' : false}">${ico('x')}<span>${L.override}</span></button>
      </div>
      <div class="jump-row"><button type="button" class="link-btn" id="jump">${ico('skip')} Jump to the ${i < S.cases.length - 1 ? 'next case' : 'results'}</button>${tip('jump', 'Jump')}</div>
    </div>
  </div>`;
  }
  function decide(choice) {
    const i = step.i,
      c = S.cases[i],
      cur = S.st[i];
    const correct = (c.truth === 'right') === (choice === 'follow');
    delete S.skipped[i];
    S.results[i] = {
      id: c.id,
      kind: c.kind,
      truth: c.truth,
      flaw: c.flaw,
      choice,
      correct,
      style: S.styles[i],
      verified: cur.verified,
      challenged: cur.challenged,
    };
    $$('.dec').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.c === choice));
      b.disabled = true;
    });
    // The player may jump away before the short delay ends: only reveal a case that still has a result.
    setTimeout(
      () => {
        if (step.t === 'case' && step.i === i && S.results[i]) go({ t: 'reveal', i }, 1);
      },
      RM() ? 0 : 260,
    );
  }

  /* ---------- Slide 3: outcome ---------- */
  function baNote(c, style) {
    if (style === 'bare')
      return c.truth === 'flawed'
        ? 'The transparent version names its own gap. That line is often where the flaw hides.'
        : 'The transparent version shows sources and limits, which makes sound advice quicker to trust.';
    return 'Bare advice drops confidence, sources and gaps. Same words, much less to judge it by.';
  }
  function revealSlide(i) {
    const c = S.cases[i],
      style = S.styles[i],
      res = S.results[i],
      L = labels(c),
      other = res.choice === 'follow' ? 'override' : 'follow';
    const f = c.flaw ? FLAWS[c.flaw] : null,
      last = i === S.cases.length - 1,
      checked = res.verified || res.challenged;
    let note = '';
    if (c.truth === 'flawed' && !checked && !res.correct) note = 'A verify or a challenge would have exposed this one.';
    else if (c.truth === 'flawed' && checked && res.correct) note = 'Your check paid off: it surfaced the flaw.';
    else if (c.truth === 'right' && checked && res.correct)
      note = 'You checked, the advice held, and you committed. That is calibrated trust.';
    else if (c.truth === 'right' && !res.correct)
      note = 'Overriding sound advice has a cost too. The checks would have backed the AI.';
    return `<div class="reveal ${res.correct ? 'good' : 'bad'}">
    <div class="rev-head">
      <span class="stamp" aria-hidden="true">${res.correct ? ico('check') : ico('x')}</span>
      <div><h3 data-focus tabindex="-1">${res.correct ? 'Good call.' : 'Missed it.'}</h3>
      <p class="truth">${c.truth === 'right' ? 'The AI was right.' : `The AI was flawed: <b>${esc(f.name)}</b>.`} You chose “${esc(L[res.choice])}”.</p></div>
    </div>
    <div class="rev-grid">
      <div class="rev-col"><span class="fl">What happened ${tip('outcome', 'the outcome')}</span><p>${esc(c.outcome[res.choice])}</p>
        <span class="fl">If you had chosen “${esc(L[other])}”</span><p class="muted">${esc(c.outcome[other])}</p></div>
      <div class="rev-col"><span class="fl">The lesson</span><p class="lesson">${esc(c.lesson)}</p>
        ${f ? `<span class="fl">Signal to watch ${tip('signal', 'a signal')}</span><p>${esc(f.signal)}</p>` : ''}
        ${note ? `<p class="check-note">${esc(note)}</p>` : ''}
        ${!res.verified ? `<details class="mini"><summary>What “Verify” would have shown</summary><p>${esc(c.verify)}</p></details>` : ''}</div>
    </div>
    <details class="ba">
      <summary><span class="fl">Before / after</span> See the same advice, bare and transparent</summary>
      <div class="ba-bar"><div class="tabs" role="tablist" aria-label="Advice style">
        <button type="button" role="tab" id="ba-bare" aria-selected="${style === 'bare'}" aria-controls="ba-panel">Bare${style === 'bare' ? ' (you saw)' : ''}</button>
        <button type="button" role="tab" id="ba-open" aria-selected="${style === 'open'}" aria-controls="ba-panel">Transparent${style === 'open' ? ' (you saw)' : ''}</button>
      </div></div>
      <div id="ba-panel" role="tabpanel" aria-labelledby="ba-${style}">${aiCard(c, style, true)}</div>
      <p class="small-note" id="ba-note">${baNote(c, style)}</p>
    </details>
    <div class="next-row"><button type="button" class="btn btn-primary" id="next">${last ? 'See my Trust Profile' : 'Next case'}${ico('arrow')}</button></div>
  </div>`;
  }

  /* ---------- Slide 4: Trust Profile ---------- */
  function profileOf(R) {
    const n = R.length,
      ok = R.filter(r => r.correct).length;
    const over = R.filter(r => r.truth === 'flawed' && r.choice === 'follow').length;
    const under = R.filter(r => r.truth === 'right' && r.choice === 'override').length;
    if (ok / n >= 0.75)
      return {
        name: 'Calibrator',
        d: 'You trusted the AI where the evidence was good and overrode it where it was not. That is the goal: not more trust or less trust, but the right amount.',
      };
    if (over > under)
      return {
        name: 'Autopilot',
        d: 'You tend to accept advice that has a hidden flaw. Spend your checks on the claim that carries the decision: a source, a date, a sample size.',
      };
    if (under > over)
      return {
        name: 'Sceptic',
        d: 'You catch flaws, but you also override sound advice, and that has a cost too. When a check backs the AI, commit.',
      };
    return {
      name: 'Coin-flipper',
      d: 'Your calls went both ways. Use the checks: verify sources and dates, and challenge any claim that sounds too precise.',
    };
  }
  const decided = () => S.results.filter(Boolean);
  function summarise(R) {
    const cell = (t, ch) => R.filter(r => r.truth === t && r.choice === ch).length;
    const g = {
      rf: cell('right', 'follow'),
      ro: cell('right', 'override'),
      ff: cell('flawed', 'follow'),
      fo: cell('flawed', 'override'),
    };
    return {
      P: profileOf(R),
      ok: R.filter(r => r.correct).length,
      n: R.length,
      g,
      role: S.role === 'mix' ? MIXED : roleOf(S.role),
    };
  }
  function profileSlide() {
    const R = decided(),
      n = R.length,
      jumped = S.skipped.filter(Boolean).length;
    if (!n)
      return `<div class="prof-wrap"><h3 class="prof-name" data-focus tabindex="-1">No profile yet</h3><p class="prof-d">You jumped every case, so there is nothing to score. Use Back to return to a case, or replay the round.</p><div class="again"><button type="button" class="btn btn-sm" id="replay">Replay this round</button><button type="button" class="link-btn" id="other">Try another role</button></div></div>`;
    const { ok, g, role, P } = summarise(R);
    const by = st => {
      const x = R.filter(r => r.style === st);
      return { n: x.length, ok: x.filter(r => r.correct).length };
    };
    const bare = by('bare'),
      open = by('open');
    const checks = R.filter(r => r.verified || r.challenged).length;
    const caught = R.filter(r => r.truth === 'flawed' && (r.verified || r.challenged) && r.correct).length;
    const met = [...new Set(R.filter(r => r.flaw).map(r => r.flaw))];
    const rb = bare.ok / Math.max(1, bare.n),
      ro = open.ok / Math.max(1, open.n);
    const styleLine =
      rb < ro
        ? 'You did better with transparent advice. Ask your AI tools for sources, dates and limits.'
        : rb > ro
          ? 'You did better with bare advice this round. Transparency only helps if you read the gaps it names.'
          : 'Same result with both styles this round.';
    return `<div class="prof-wrap">
    <div class="prof">
      <div class="prof-main">
        <p class="eyebrow">Your Trust Profile ${tip('profile', 'the Trust Profile')} · ${esc(role.name)} round</p>
        <h3 class="prof-name" data-focus tabindex="-1"><span class="vh">Your Trust Profile: </span>${esc(P.name)}</h3>
        <p class="prof-score">${ok} of ${n} decisions were good calls${jumped ? ` · ${jumped} jumped` : ''}</p>
        <p class="prof-d">${esc(P.d)}</p>
        <p class="g-cap">Your decisions at a glance ${tip('grid', 'this grid')}</p>
        <div class="grid2" role="table" aria-label="Your calls: was the AI right, and did you follow it?">
          <div role="row" class="g-row g-head"><span role="columnheader" class="g-corner"></span><span role="columnheader">You followed</span><span role="columnheader">You overrode</span></div>
          <div role="row" class="g-row"><span role="rowheader">AI was right</span>
            <span role="cell" class="g-cell good ${g.rf ? 'has' : ''}"><b>${g.rf}</b>Earned trust</span>
            <span role="cell" class="g-cell bad ${g.ro ? 'has' : ''}"><b>${g.ro}</b>Under-trust</span></div>
          <div role="row" class="g-row"><span role="rowheader">AI was flawed</span>
            <span role="cell" class="g-cell bad ${g.ff ? 'has' : ''}"><b>${g.ff}</b>Over-trust</span>
            <span role="cell" class="g-cell good ${g.fo ? 'has' : ''}"><b>${g.fo}</b>Good catch</span></div>
        </div>
      </div>
      <div class="prof-side">
        <ul class="stats">
          <li><b>${checks} of ${n}</b><span>cases you checked before deciding</span></li>
          <li><b>${caught}</b><span>flaw${caught === 1 ? '' : 's'} you caught after checking</span></li>
          <li><b>${bare.ok}/${bare.n} vs ${open.ok}/${open.n}</b><span>right calls with bare vs transparent advice. ${esc(styleLine)}</span></li>
        </ul>
        ${
          met.length
            ? `<p class="sig-h">Signals from this round</p><ul class="signals">${met
                .map(k => {
                  const missed = R.some(r => r.flaw === k && !r.correct);
                  return `<li><span class="flag ${missed ? '' : 'ok'}">${missed ? 'Missed' : 'Caught'}</span><span><b>${esc(FLAWS[k].name)}.</b> ${esc(FLAWS[k].signal)}</span></li>`;
                })
                .join('')}</ul>`
            : ''
        }
      </div>
    </div>
    <div class="share">
      <div class="share-prev"><canvas id="card" width="1200" height="630" role="img" aria-label="Share card: ${esc(P.name)}, ${ok} of ${n} calls right"></canvas></div>
      <div class="share-txt">
        <p class="sig-h">Share your card</p>
        <p>An image of your profile, made on this page. Nothing is uploaded.</p>
        <div class="exp-actions">
          <button type="button" class="btn btn-primary btn-sm" id="dl">${ico('down')}<span>Download PNG</span></button>
          <button type="button" class="btn btn-sm" id="cp">${ico('copy')}<span>Copy summary</span></button>
        </div>
        <div class="again">
          <button type="button" class="btn btn-sm" id="replay">Replay this round</button>
          <button type="button" class="link-btn" id="other">Try another role</button>
        </div>
      </div>
    </div>
    <div class="cta">
      <div><p class="cta-h">Want your whole team to train this?</p><p>Override can be tailored to your organisation’s roles, tools and real decisions, or run as a facilitated workshop.</p></div>
      <a class="btn btn-primary" href="#teams">See the team options${ico('arrow')}</a>
    </div>
  </div>`;
  }

  function drawCard({ P, ok, n, g, role }) {
    const x = $('#card').getContext('2d');
    const draw = () => {
      const app = getComputedStyle(document.documentElement).getPropertyValue('--app').trim() || '#be185d';
      x.fillStyle = '#fff';
      x.fillRect(0, 0, 1200, 630);
      x.strokeStyle = '#0a0a0a';
      x.lineWidth = 4;
      x.strokeRect(24, 24, 1152, 582);
      x.fillStyle = '#0a0a0a';
      x.font = '600 26px "Space Grotesk", sans-serif';
      x.fillText('OVERRIDE · AI JUDGMENT GYM', 72, 100);
      x.fillStyle = '#525252';
      x.font = '500 28px "Archivo", sans-serif';
      x.fillText(`${role.name} round · ${ok} of ${n} calls right`, 72, 156);
      x.fillStyle = app;
      x.font = '700 104px "Space Grotesk", sans-serif';
      x.fillText(P.name, 66, 290);
      x.fillStyle = '#171717';
      x.font = '400 28px "Archivo", sans-serif';
      wrap(x, P.d.split('. ')[0] + '.', 72, 350, 560, 38);
      x.fillStyle = '#0a0a0a';
      x.font = '600 22px "Space Grotesk", sans-serif';
      x.fillText('elpiro.design/lab/override', 72, 560);
      const ox = 720,
        oy = 200,
        s = 190;
      const cells = [
        [g.rf, 'Earned trust', true],
        [g.ro, 'Under-trust', false],
        [g.ff, 'Over-trust', false],
        [g.fo, 'Good catch', true],
      ];
      x.font = '600 18px "Space Grotesk", sans-serif';
      x.fillStyle = '#525252';
      x.fillText('FOLLOWED', ox + 40, oy - 18);
      x.fillText('OVERRODE', ox + s + 50, oy - 18);
      x.save();
      x.translate(ox - 18, oy + s - 40);
      x.rotate(-Math.PI / 2);
      x.fillText('AI RIGHT', 0, 0);
      x.restore();
      x.save();
      x.translate(ox - 18, oy + 2 * s - 30);
      x.rotate(-Math.PI / 2);
      x.fillText('AI FLAWED', 0, 0);
      x.restore();
      cells.forEach(([v, l, good], k) => {
        const cx = ox + (k % 2) * (s + 10),
          cy = oy + Math.floor(k / 2) * (s + 10);
        x.lineWidth = 3;
        x.strokeStyle = v ? (good ? app : '#0a0a0a') : '#e4e4e7';
        if (v && good) {
          x.fillStyle = app;
          x.fillRect(cx, cy, s, s);
        }
        x.strokeRect(cx, cy, s, s);
        x.fillStyle = v && good ? '#fff' : v ? '#0a0a0a' : '#a1a1aa';
        x.font = '700 72px "Space Grotesk", sans-serif';
        x.fillText(String(v), cx + 24, cy + 96);
        x.font = '600 22px "Archivo", sans-serif';
        x.fillText(l, cx + 24, cy + s - 28);
      });
    };
    draw();
    document.fonts.ready.then(draw); // redraw once the web fonts are loaded
  }
  function wrap(x, t, X, Y, w, lh) {
    let line = '',
      y = Y;
    for (const word of t.split(' ')) {
      const test = line ? line + ' ' + word : word;
      if (x.measureText(test).width > w && line) {
        x.fillText(line, X, y);
        line = word;
        y += lh;
      } else line = test;
    }
    if (line) x.fillText(line, X, y);
  }

  /* ---------- Wiring per slide ---------- */
  function wire() {
    if (step.t === 'guide') {
      $('#to-roles').onclick = () => {
        if (resume) {
          const r = resume;
          resume = null;
          go(r, 1);
        } else go({ t: 'role' }, 1);
      };
      return;
    }
    if (step.t === 'role') {
      $$('#slide .mode').forEach(b => (b.onclick = () => start(b.dataset.role)));
      return;
    }
    if (step.t === 'case') {
      const cur = S.st[step.i];
      const re = id => {
        renderStep();
        const el = $(id);
        if (el) el.focus();
      };
      $('#verify').onclick = () => {
        if (cur.verified) return;
        cur.verified = true;
        re('#find-verify');
      };
      $('#challenge').onclick = () => {
        if (cur.challenged) return;
        cur.challenged = true;
        re('#find-challenge');
      };
      const hy = $('#hypo');
      if (hy)
        hy.onclick = () => {
          cur.hypo = !cur.hypo;
          re('#hypo');
        };
      $$('.dec').forEach(b => (b.onclick = () => decide(b.dataset.c)));
      $('#jump').onclick = jump;
      return;
    }
    if (step.t === 'reveal') {
      const c = S.cases[step.i];
      $$('.ba .tabs button').forEach(
        b =>
          (b.onclick = () => {
            const st = b.id === 'ba-bare' ? 'bare' : 'open';
            $$('.ba .tabs button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
            $('#ba-panel').setAttribute('aria-labelledby', b.id);
            $('#ba-panel').innerHTML = aiCard(c, st, true);
            $('#ba-note').textContent = baNote(c, st);
          }),
      );
      $('#next').onclick = () => go(step.i < S.cases.length - 1 ? { t: 'case', i: step.i + 1 } : { t: 'profile' }, 1);
      return;
    }
    $('#replay').onclick = () => start(S.role);
    $('#other').onclick = () => go({ t: 'role' }, -1);
    if (!$('#card')) return; // every case was jumped: nothing to share
    const summary = summarise(decided()),
      { P, ok, n, role } = summary;
    drawCard(summary);
    $('#dl').onclick = () => {
      const a = document.createElement('a');
      a.download = 'override-trust-profile.png';
      a.href = $('#card').toDataURL('image/png');
      a.click();
      toast('Downloaded override-trust-profile.png');
    };
    $('#cp').onclick = () => {
      const t = `My Override Trust Profile: ${P.name}. ${ok} of ${n} calls right in the ${role.name} round. Override, the AI judgment gym by Ellie Piroozi: https://elpiro.design/lab/override/`;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
        () => toast('Summary copied.'),
        () => toast('Copy is blocked in this browser.'),
      );
    };
  }

  $('#back').onclick = back;
  $('#bar-jump').onclick = () => {
    if (step.t === 'case') jump();
  };
  $('#guide-btn').onclick = () => {
    if (step.t !== 'guide') {
      resume = step.t === 'role' ? null : step;
      go({ t: 'guide' }, -1);
    }
  };

  renderStep();
})();
