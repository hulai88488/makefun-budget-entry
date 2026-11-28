// The pages. Each view is a function of the household state that returns HTML,
// and the main loop wires the buttons after the HTML lands. All money is computed
// from the same state, so adding a transaction on one page moves the dashboard,
// the budget bars and the goals on the others.
import { CATEGORIES, GOALS, HOUSEHOLD, INCOME, money, money0, UPCOMING_BILLS } from './data.js';

function catById(id) {
  return CATEGORIES.find((c) => c.id === id) || { label: id, color: '#999' };
}

export function totals(state) {
  const income = state.income.reduce((s, i) => s + i.amount, 0);
  const spent = state.transactions.reduce((s, t) => s + t.amount, 0);
  return { income, spent, left: income - spent };
}

export function spentByCategory(state) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of state.transactions) out[t.category] = (out[t.category] || 0) + t.amount;
  return out;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function viewDashboard(state) {
  const { income, spent, left } = totals(state);
  const byCat = spentByCategory(state);
  const top = [...CATEGORIES].sort((a, b) => byCat[b.id] - byCat[a.id]).slice(0, 5);
  const maxTop = Math.max(...top.map((c) => byCat[c.id]), 1);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const health = left >= 0
    ? { cls: 'good', text: 'On track — ' + money(left) + ' left this month' }
    : { cls: 'bad', text: 'Over by ' + money(-left) + ' — review the budget' };
  const bills = [...state.bills].sort((a, b) => (a.due < b.due ? -1 : 1)).slice(0, 4);

  return `
    <h1>${esc(HOUSEHOLD.month)} — ${esc(HOUSEHOLD.name)}</h1>
    <p class="lede">Two adults, one shared pot. Here is where the month stands, to the dollar.</p>
    <div class="grid grid-3">
      <div class="card stat good"><div class="label">Income this month</div><div class="value">${money(income)}</div><div class="sub">${state.income.length} paydays, incl. ${money0(state.income.find((i) => i.id === 'inc-freelance')?.amount || 0)} freelance</div></div>
      <div class="card stat"><div class="label">Spent so far</div><div class="value">${money(spent)}</div><div class="sub">${state.transactions.length} transactions · ${money0(spent / 28)} a day</div></div>
      <div class="card stat ${left >= 0 ? 'good' : 'bad'}"><div class="label">Left to spend</div><div class="value">${money(left)}</div><div class="sub"><span class="pill ${health.cls}">${health.text}</span></div></div>
    </div>
    <div class="grid grid-2">
      <section class="card">
        <h2>Where the money went</h2>
        ${top.map((c) => `
          <div class="bar-row">
            <span>${esc(c.label)}</span>
            <span class="bar"><i style="width:${Math.min(100, (byCat[c.id] / maxTop) * 100)}%;background:${c.color}"></i></span>
            <span class="num">${money(byCat[c.id])}</span>
            <span class="pct">${Math.round((byCat[c.id] / Math.max(spent, 1)) * 100)}%</span>
          </div>`).join('')}
        <p class="muted" style="margin-top:12px">Housing is the biggest slice, as it should be. Food is second — see the <a href="#/budget">budget</a> for the full breakdown.</p>
      </section>
      <section class="card">
        <h2>Latest spending</h2>
        <table><tbody>
          ${recent.map((t) => `<tr><td><span class="cat" style="background:${catById(t.category).color}"></span>${esc(t.label)}<br><span class="cat-label">${t.date} · ${esc(catById(t.category).label)}</span></td><td class="num">−${money(t.amount)}</td></tr>`).join('')}
        </tbody></table>
        <p style="margin-top:12px"><a href="#/transactions">See all ${state.transactions.length} transactions →</a></p>
      </section>
    </div>
    <section class="card">
      <h2>Bills coming up</h2>
      <table><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th></tr></thead><tbody>
        ${bills.map((b) => `<tr><td>${esc(b.label)}</td><td>${b.due}</td><td class="num">${money(b.amount)}</td></tr>`).join('')}
      </tbody></table>
      <p class="muted" style="margin-top:10px">Total still to pay this cycle: <b>${money(bills.reduce((s, b) => s + b.amount, 0))}</b>. The dashboard's "left to spend" already counts the money set aside for them.</p>
    </section>`;
}

export function viewBudget(state) {
  const byCat = spentByCategory(state);
  const { income } = totals(state);
  const rows = CATEGORIES.map((c) => {
    const spent = byCat[c.id] || 0;
    const pct = c.budget > 0 ? Math.round((spent / c.budget) * 100) : 0;
    const over = spent > c.budget;
    return { c, spent, pct, over };
  });
  const totalBudget = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);

  return `
    <h1>Budget — ${esc(HOUSEHOLD.month)}</h1>
    <p class="lede">A plan for every dollar. Change a monthly limit and the bars move at once.</p>
    <div class="grid grid-3">
      <div class="card stat"><div class="label">Planned for the month</div><div class="value">${money(totalBudget)}</div><div class="sub">${Math.round((totalBudget / income) * 100)}% of take-home pay</div></div>
      <div class="card stat"><div class="label">Spent against the plan</div><div class="value">${money(totalSpent)}</div><div class="sub">${Math.round((totalSpent / Math.max(totalBudget, 1)) * 100)}% of the plan used</div></div>
      <div class="card stat ${totalSpent <= totalBudget ? 'good' : 'bad'}"><div class="label">Plan left</div><div class="value">${money(totalBudget - totalSpent)}</div><div class="sub">${rows.filter((r) => r.over).length} categor${rows.filter((r) => r.over).length === 1 ? 'y' : 'ies'} over budget</div></div>
    </div>
    <section class="card">
      <h2>By category</h2>
      ${rows.map((r) => `
        <div class="bar-row ${r.over ? 'over' : ''}">
          <span>${esc(r.c.label)}</span>
          <span class="bar"><i style="width:${Math.min(100, r.pct)}%;background:${r.over ? 'var(--red)' : r.c.color}"></i></span>
          <span class="num">${money(r.spent)} / ${money0(r.c.budget)}</span>
          <span class="pct">${r.pct}%${r.over ? ' — over' : ''}</span>
        </div>`).join('')}
      <p class="muted" style="margin-top:12px">Savings is treated as a bill, not a leftover: ${money0(CATEGORIES.find((c) => c.id === 'savings').budget)} moves out on payday, before anything else is spent.</p>
    </section>
    <section class="card">
      <h2>Change a monthly limit</h2>
      <form class="add" id="budget-form">
        <div><label for="budget-cat">Category</label><select id="budget-cat">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></div>
        <div><label for="budget-amount">New monthly limit ($)</label><input id="budget-amount" type="number" min="0" step="10" value="750" required></div>
        <div><button type="submit">Save limit</button></div>
      </form>
    </section>`;
}

export function viewTransactions(state, filter) {
  const cats = [{ id: 'all', label: 'All' }, ...CATEGORIES];
  const list = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .filter((t) => filter === 'all' || t.category === filter);
  const total = list.reduce((s, t) => s + t.amount, 0);

  return `
    <h1>Transactions</h1>
    <p class="lede">Every dollar out, in order. Add one and the dashboard and budget update with it.</p>
    <section class="card">
      <h2>Add a transaction</h2>
      <form class="add" id="tx-form">
        <div><label for="tx-label">What was it?</label><input id="tx-label" type="text" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></div>
        <div><label for="tx-amount">Amount ($)</label><input id="tx-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
        <div><label for="tx-cat">Category</label><select id="tx-cat">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></div>
        <div><label for="tx-date">Date</label><input id="tx-date" type="date" value="2026-11-28" required></div>
        <div><button type="submit">Add</button></div>
      </form>
    </section>
    <section class="card">
      <h2>${list.length} transaction${list.length === 1 ? '' : 's'} · ${money(total)}</h2>
      <div class="filters">${cats.map((c) => `<button data-filter="${c.id}" class="${filter === c.id ? 'on' : ''}">${esc(c.label)}</button>`).join('')}</div>
      <table>
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>
          ${list.map((t) => `<tr><td>${t.date.slice(5)}</td><td>${esc(t.label)}</td><td><span class="cat" style="background:${catById(t.category).color}"></span>${esc(catById(t.category).label)}</td><td class="num">−${money(t.amount)}</td><td><button class="danger" data-delete="${t.id}">Delete</button></td></tr>`).join('')}
        </tbody>
      </table>
      ${list.length === 0 ? '<p class="muted">Nothing in this category yet.</p>' : ''}
    </section>`;
}

export function viewGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  return `
    <h1>Savings goals</h1>
    <p class="lede">Money with a job to do. Put some toward a goal and watch the bar move.</p>
    <div class="grid grid-3">
      <div class="card stat good"><div class="label">Saved across goals</div><div class="value">${money(totalSaved)}</div><div class="sub">${state.goals.length} goals running</div></div>
      <div class="card stat"><div class="label">Still to save</div><div class="value">${money(totalTarget - totalSaved)}</div><div class="sub">to reach every target</div></div>
      <div class="card stat"><div class="label">Overall progress</div><div class="value">${Math.round((totalSaved / totalTarget) * 100)}%</div><div class="sub">of ${money(totalTarget)} in targets</div></div>
    </div>
    <section class="card">
      ${state.goals.map((g) => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        return `
        <div class="goal">
          <div><h3>${esc(g.label)}</h3><div class="note">${esc(g.note)}</div></div>
          <div class="saved">${money(g.saved)} <span class="muted">of ${money0(g.target)}</span></div>
          <div class="bar"><i style="width:${pct}%;background:var(--green)"></i></div>
          <div class="add-money">
            <label for="add-${g.id}" class="muted">Add $</label>
            <input id="add-${g.id}" type="number" min="1" step="5" placeholder="50">
            <button class="small" data-goal="${g.id}">Add to goal</button>
            <span class="muted">${pct}% there · ${money(g.target - g.saved)} to go</span>
          </div>
        </div>`;
      }).join('')}
    </section>
    <section class="card">
      <h2>Start a new goal</h2>
      <form class="add" id="goal-form">
        <div><label for="goal-label">What are you saving for?</label><input id="goal-label" type="text" placeholder="e.g. New sofa" required maxlength="60"></div>
        <div><label for="goal-target">Target ($)</label><input id="goal-target" type="number" min="1" step="10" placeholder="500" required></div>
        <div><label for="goal-saved">Already saved ($)</label><input id="goal-saved" type="number" min="0" step="10" value="0"></div>
        <div><button type="submit">Create goal</button></div>
      </form>
    </section>`;
}

export function viewCalculator(state) {
  const { income } = totals(state);
  const needs = Math.round(income * 0.5);
  const wants = Math.round(income * 0.3);
  const save = Math.round(income * 0.2);
  const byCat = spentByCategory(state);
  const actualNeeds = byCat.housing + byCat.utilities + byCat.transport + byCat.food;
  const actualWants = byCat.fun + byCat.shopping;
  const actualSave = byCat.savings + byCat.health;

  return `
    <h1>Calculator — the 50 / 30 / 20 rule</h1>
    <p class="lede">A classic split for take-home pay: 50% needs, 30% wants, 20% savings. See how this household measures up, then try your own numbers.</p>
    <div class="grid grid-2">
      <section class="card">
        <h2>This household, on ${money(income)} a month</h2>
        <div class="split">
          <div class="cell"><span>Needs — 50%</span><b>${money(needs)}</b><span>housing, bills, transport, food</span></div>
          <div class="cell"><span>Wants — 30%</span><b>${money(wants)}</b><span>fun, eating out, shopping</span></div>
          <div class="cell"><span>Savings — 20%</span><b>${money(save)}</b><span>goals and the emergency fund</span></div>
        </div>
        <p style="margin-top:14px">Actual this month: needs <b>${money(actualNeeds)}</b> (${Math.round((actualNeeds / income) * 100)}%), wants <b>${money(actualWants)}</b> (${Math.round((actualWants / income) * 100)}%), savings &amp; health <b>${money(actualSave)}</b> (${Math.round((actualSave / income) * 100)}%).</p>
        <p class="muted">Verdict: ${actualSave >= save ? 'savings are ahead of the rule — the household is living below its means.' : 'savings are below the 20% line. Moving ' + money(save - actualSave) + ' from wants would close the gap.'}</p>
      </section>
      <section class="card">
        <h2>Try your own income</h2>
        <div><label for="calc-income">Monthly take-home pay ($)</label><input id="calc-income" type="number" min="1" step="50" value="${income}" required></div>
        <div style="margin-top:10px"><button type="button" id="calc-run">Split it</button></div>
        <div id="calc-out"></div>
        <div class="note" style="margin-top:14px">The rule is a starting point, not a law. High-rent cities push needs past 50%; the fix is usually to shrink wants first, not to skip savings.</div>
      </section>
    </div>
    <section class="card">
      <h2>How long until a goal is funded?</h2>
      <p>At the household's current savings pace of <b>${money(byCat.savings)}</b> a month, the emergency fund (${money(GOALS[0].target - GOALS[0].saved)} still to go) is fully funded in <b>${Math.ceil((GOALS[0].target - GOALS[0].saved) / Math.max(byCat.savings, 1))} months</b>, and the Lisbon holiday (${money(GOALS[1].target - GOALS[1].saved)} to go) in <b>${Math.ceil((GOALS[1].target - GOALS[1].saved) / Math.max(byCat.savings, 1))} months</b> at the same pace.</p>
      <p class="muted">Change the savings budget on the <a href="#/budget">budget</a> page and this answer moves with it.</p>
    </section>`;
}

export function calcSplit(income) {
  return {
    needs: Math.round(income * 0.5),
    wants: Math.round(income * 0.3),
    save: Math.round(income * 0.2),
  };
}
