// The household's money, in one place. Everything the site shows comes from here:
// a November 2026 month for a two-adult household, with a monthly take-home income,
// a budget per category, the month's real transactions, the recurring bills, and
// the savings goals. The app reads this as its starting state and then lets the
// household change it: add a transaction, move a budget, or put money toward a goal,
// and every page recomputes from the same state.

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: ['Mara', 'Jon'],
  currency: 'USD',
  month: 'November 2026',
};

export const INCOME = [
  { id: 'inc-salary-mara', label: "Mara's salary (take-home)", amount: 3850, day: 1, recurring: true },
  { id: 'inc-salary-jon', label: "Jon's salary (take-home)", amount: 3120, day: 15, recurring: true },
  { id: 'inc-freelance', label: 'Freelance design (Mara)', amount: 420, day: 20, recurring: false },
];

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#4f6df5', budget: 1450 },
  { id: 'food', label: 'Food & groceries', color: '#2fae6e', budget: 750 },
  { id: 'transport', label: 'Transport', color: '#e8a33c', budget: 280 },
  { id: 'utilities', label: 'Utilities & bills', color: '#7c5cd6', budget: 310 },
  { id: 'health', label: 'Health', color: '#e5534b', budget: 180 },
  { id: 'fun', label: 'Fun & eating out', color: '#e06ba7', budget: 240 },
  { id: 'shopping', label: 'Shopping & home', color: '#2aa8b5', budget: 200 },
  { id: 'savings', label: 'Savings', color: '#3d9b4f', budget: 900 },
];

// The month's transactions so far, newest last. Amounts are what left the account.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', label: 'Rent — Maple Court Apt 4B', category: 'housing', amount: 1350 },
  { id: 't02', date: '2026-11-01', label: 'City power & light', category: 'utilities', amount: 96.40 },
  { id: 't03', date: '2026-11-02', label: 'GreenMart weekly shop', category: 'food', amount: 142.18 },
  { id: 't04', date: '2026-11-03', label: 'Metro card top-up (Jon)', category: 'transport', amount: 34 },
  { id: 't05', date: '2026-11-04', label: 'Pharmacy — prescriptions', category: 'health', amount: 28.50 },
  { id: 't06', date: '2026-11-05', label: 'Internet & mobile', category: 'utilities', amount: 89 },
  { id: 't07', date: '2026-11-06', label: 'Cinema — Friday night', category: 'fun', amount: 31 },
  { id: 't08', date: '2026-11-07', label: 'GreenMart weekly shop', category: 'food', amount: 128.44 },
  { id: 't09', date: '2026-11-08', label: 'Fuel — station on Route 9', category: 'transport', amount: 42.60 },
  { id: 't10', date: '2026-11-09', label: 'Water bill', category: 'utilities', amount: 41.20 },
  { id: 't11', date: '2026-11-10', label: 'Takeaway Thai (both)', category: 'fun', amount: 38.75 },
  { id: 't12', date: '2026-11-11', label: 'Dentist check-up (Mara)', category: 'health', amount: 65 },
  { id: 't13', date: '2026-11-12', label: 'GreenMart weekly shop', category: 'food', amount: 151.02 },
  { id: 't14', date: '2026-11-13', label: 'Streaming — film & music', category: 'fun', amount: 24.98 },
  { id: 't15', date: '2026-11-14', label: 'Hardware store — shelf brackets', category: 'shopping', amount: 46.90 },
  { id: 't16', date: '2026-11-15', label: 'Metro card top-up (Mara)', category: 'transport', amount: 34 },
  { id: 't17', date: '2026-11-16', label: 'GreenMart weekly shop', category: 'food', amount: 119.87 },
  { id: 't18', date: '2026-11-17', label: 'Gym — monthly membership', category: 'health', amount: 39 },
  { id: 't19', date: '2026-11-18', label: 'Birthday gift for Jon’s mum', category: 'shopping', amount: 52 },
  { id: 't20', date: '2026-11-19', label: 'Lunch out with colleagues', category: 'fun', amount: 18.40 },
  { id: 't21', date: '2026-11-20', label: 'GreenMart weekly shop', category: 'food', amount: 134.55 },
  { id: 't22', date: '2026-11-21', label: 'Fuel — station on Route 9', category: 'transport', amount: 38.20 },
  { id: 't23', date: '2026-11-22', label: 'New kettle (old one died)', category: 'shopping', amount: 34.99 },
  { id: 't24', date: '2026-11-23', label: 'GreenMart weekly shop', category: 'food', amount: 108.30 },
  { id: 't25', date: '2026-11-24', label: 'Home insurance — monthly', category: 'housing', amount: 58 },
  { id: 't26', date: '2026-11-25', label: 'Pizza night', category: 'fun', amount: 27.50 },
  { id: 't27', date: '2026-11-26', label: 'GreenMart weekly shop', category: 'food', amount: 96.41 },
  { id: 't28', date: '2026-11-27', label: 'Transfer to emergency fund', category: 'savings', amount: 500 },
  { id: 't29', date: '2026-11-28', label: 'Transfer to holiday fund', category: 'savings', amount: 200 },
];

// Bills still to come this month, with the day they fall due.
export const UPCOMING_BILLS = [
  { id: 'b1', label: 'City power & light (Dec estimate)', amount: 102, due: '2026-12-01', category: 'utilities' },
  { id: 'b2', label: 'Internet & mobile', amount: 89, due: '2026-12-05', category: 'utilities' },
  { id: 'b3', label: 'Car insurance — quarterly', amount: 214, due: '2026-12-10', category: 'transport' },
  { id: 'b4', label: 'Gym — monthly membership', amount: 39, due: '2026-12-17', category: 'health' },
];

export const GOALS = [
  { id: 'g1', label: 'Emergency fund', target: 6000, saved: 4200, note: 'Six months of essentials, for the unexpected.' },
  { id: 'g2', label: 'Summer holiday — Lisbon', target: 2400, saved: 1150, note: 'Flights and a week by the sea, July 2027.' },
  { id: 'g3', label: 'New washing machine', target: 650, saved: 480, note: 'The current one is on its last spin.' },
];

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}
