// Boot, routing and state. The site is a small hash router: #/ is the dashboard,
// #/budget the budget, #/transactions the ledger, #/goals the savings goals and
// #/calculator the 50/30/20 rule. State starts from app/data.js and is kept in
// localStorage, so a change on one page is still there when the household comes back.
// Every control does what it says: adding a transaction, moving a budget, funding a
// goal, or running the calculator all recompute the same state and re-render.
import { CATEGORIES, GOALS, INCOME, money, TRANSACTIONS, UPCOMING_BILLS } from './data.js';
import { calcSplit, viewBudget, viewCalculator, viewDashboard, viewGoals, viewTransactions } from './views.js';

const KEY = 'nest-budget-v1';
const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('[data-nav]')];

function defaultState() {
  return {
    income: INCOME.map((i) => ({ ...i })),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    bills: UPCOMING_BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    // A stored state is only trusted if it has the shape this version expects.
    if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return defaultState();
    return parsed;
  } catch {
    return defaultState();
  }
}

function saveState(state) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage can be off (private windows): the site still works for this visit.
  }
}

let state = loadState();
// The budget view reads limits from state, so keep the category list in sync.
function syncBudgets() {
  for (const c of CATEGORIES) c.budget = state.budgets[c.id] ?? c.budget;
}
syncBudgets();

function route() {
  const hash = window.location.hash || '#/';
  const [path, query] = hash.slice(2).split('?');
  const params = new URLSearchParams(query || '');
  const page = path.split('/')[0] || '';
  const filter = params.get('filter') || 'all';

  for (const a of navLinks) a.classList.toggle('active', a.dataset.nav === (page || 'dashboard'));

  if (page === 'budget') app.innerHTML = viewBudget(state);
  else if (page === 'transactions') app.innerHTML = viewTransactions(state, filter);
  else if (page === 'goals') app.innerHTML = viewGoals(state);
  else if (page === 'calculator') app.innerHTML = viewCalculator(state);
  else app.innerHTML = viewDashboard(state);

  wire(page, filter);
  window.scrollTo(0, 0);
}

function wire(page, filter) {
  if (page === 'budget') {
    const form = document.getElementById('budget-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const cat = document.getElementById('budget-cat').value;
      const amount = Number(document.getElementById('budget-amount').value);
      if (!Number.isFinite(amount) || amount < 0) return;
      state.budgets[cat] = Math.round(amount);
      syncBudgets();
      saveState(state);
      route();
    });
  }

  if (page === 'transactions') {
    const form = document.getElementById('tx-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const label = document.getElementById('tx-label').value.trim();
      const amount = Number(document.getElementById('tx-amount').value);
      const category = document.getElementById('tx-cat').value;
      const date = document.getElementById('tx-date').value;
      if (!label || !Number.isFinite(amount) || amount <= 0 || !date) return;
      state.transactions.push({
        id: 't' + Date.now().toString(36),
        date, label, category, amount: Math.round(amount * 100) / 100,
      });
      saveState(state);
      route();
    });
    for (const btn of app.querySelectorAll('[data-filter]')) {
      btn.addEventListener('click', () => {
        window.location.hash = '#/transactions' + (btn.dataset.filter === 'all' ? '' : '?filter=' + btn.dataset.filter);
      });
    }
    for (const btn of app.querySelectorAll('[data-delete]')) {
      btn.addEventListener('click', () => {
        state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.delete);
        saveState(state);
        route();
      });
    }
  }

  if (page === 'goals') {
    const form = document.getElementById('goal-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const label = document.getElementById('goal-label').value.trim();
      const target = Number(document.getElementById('goal-target').value);
      const saved = Number(document.getElementById('goal-saved').value) || 0;
      if (!label || !Number.isFinite(target) || target <= 0) return;
      state.goals.push({
        id: 'g' + Date.now().toString(36),
        label, target: Math.round(target), saved: Math.round(saved),
        note: 'Added by the household.',
      });
      saveState(state);
      route();
    });
    for (const btn of app.querySelectorAll('[data-goal]')) {
      btn.addEventListener('click', () => {
        const input = document.getElementById('add-' + btn.dataset.goal);
        const amount = Number(input.value);
        if (!Number.isFinite(amount) || amount <= 0) return;
        const goal = state.goals.find((g) => g.id === btn.dataset.goal);
        if (!goal) return;
        goal.saved = Math.min(goal.target, goal.saved + Math.round(amount));
        saveState(state);
        route();
      });
    }
  }

  if (page === 'calculator') {
    const btn = document.getElementById('calc-run');
    const out = document.getElementById('calc-out');
    const run = () => {
      const income = Number(document.getElementById('calc-income').value);
      if (!Number.isFinite(income) || income <= 0) return;
      const s = calcSplit(income);
      out.innerHTML = `
        <div class="calc-result">
          <h3>On ${money(income)} a month</h3>
          <div class="split">
            <div class="cell"><span>Needs — 50%</span><b>${money(s.needs)}</b><span>rent, bills, transport, food</span></div>
            <div class="cell"><span>Wants — 30%</span><b>${money(s.wants)}</b><span>fun, eating out, shopping</span></div>
            <div class="cell"><span>Savings — 20%</span><b>${money(s.save)}</b><span>goals and the emergency fund</span></div>
          </div>
        </div>`;
    };
    btn.addEventListener('click', run);
    document.getElementById('calc-income').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') run();
    });
  }
}

// A fresh start for anyone who wants the sample month back.
window.addEventListener('keydown', (e) => {
  if (e.key === 'r' && e.altKey) {
    window.localStorage.removeItem(KEY);
    state = defaultState();
    syncBudgets();
    route();
  }
});

window.addEventListener('hashchange', route);
route();
