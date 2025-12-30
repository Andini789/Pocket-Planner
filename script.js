const expenseForm = document.getElementById('expenseForm');
const expenseList = document.getElementById('expenseList');
const totalSpentEl = document.getElementById('totalSpent');
const remainingEl = document.getElementById('remaining');
const progressFill = document.getElementById('progressFill');
const overspendWarning = document.getElementById('overspendWarning');
const setBudgetBtn = document.getElementById('setBudget');
const resetBtn = document.getElementById('resetData');

let budget = 2000;
let expenses = [];

const STORAGE_KEY = 'pocketPlannerData';

const categoryColors = {
  Food: 'food',
  Transport: 'transport',
  Health: 'health',
  Other: 'other'
};

function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const data = JSON.parse(saved);
    budget = data.budget || 2000;
    expenses = data.expenses || [];
  } else {
    // Seed data
    expenses = [
      { date: '2025-12-25', amount: 120, category: 'Food', remarks: 'Christmas dinner' },
      { date: '2025-12-24', amount: 45, category: 'Transport', remarks: 'Grab ride' },
      { date: '2025-12-23', amount: 180, category: 'Health', remarks: 'Medicine' },
      { date: '2025-12-22', amount: 68, category: 'Other', remarks: 'Gift' }
    ];
    saveData();
  }
  render();
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ budget, expenses }));
}

function render() {
  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const remaining = budget - totalSpent;

  totalSpentEl.textContent = `RM${totalSpent.toFixed(2)}`;
  remainingEl.textContent = remaining < 0 ? `RM-${Math.abs(remaining).toFixed(2)}` : `RM${remaining.toFixed(2)}`;

  const percent = budget > 0 ? Math.min((totalSpent / budget) * 100, 150) : 0;
  progressFill.style.width = percent + '%';
  progressFill.style.background = percent > 100 ? '#ef4444' : 'linear-gradient(90deg, #38bdf8, #0ea5e9)';

  overspendWarning.classList.toggle('hidden', totalSpent <= budget);

  // Category Summary
  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {});

  let summarySection = document.querySelector('.category-summary');
  if (!summarySection) {
    summarySection = document.createElement('div');
    summarySection.className = 'category-summary';
    document.querySelector('.add-expense').insertAdjacentElement('afterend', summarySection);
  }

  summarySection.innerHTML = Object.keys(categoryTotals).length === 0 
    ? '<p style="grid-column: 1 / -1; text-align: center; color: #64748b;">No expenses yet.</p>'
    : Object.entries(categoryTotals).map(([cat, amount]) => {
        const percentOfBudget = budget > 0 ? (amount / budget) * 100 : 0;
        const cls = categoryColors[cat] || 'other';
        return `
          <div class="category-box cat-${cls}">
            <h4>${cat}</h4>
            <div class="amount">RM${amount.toFixed(2)}</div>
            <div class="percent">${percentOfBudget.toFixed(1)}% of budget</div>
            <div class="mini-progress">
              <div class="mini-fill" style="width: ${Math.min(percentOfBudget, 100)}%"></div>
            </div>
          </div>
        `;
      }).join('');

  // Expense List
  expenseList.innerHTML = expenses
    .slice()
    .reverse()
    .map(exp => {
      const cls = categoryColors[exp.category] || 'other';
      return `
        <div class="expense-item ${cls}">
          <div>
            <strong>${exp.date}</strong> • ${exp.category}<br>
            ${exp.remarks ? exp.remarks : '<em>No remarks</em>'}
          </div>
          <strong>RM${exp.amount.toFixed(2)}</strong>
        </div>
      `;
    })
    .join('');
}

expenseForm.addEventListener('submit', e => {
  e.preventDefault();

  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const date = document.getElementById('date').value;
  const remarks = document.getElementById('remarks').value.trim();

  if (!date || isNaN(amount) || amount <= 0 || !category) {
    alert('Please fill Date, Amount (>0), and Category.');
    return;
  }

  expenses.push({ date, amount, category, remarks });
  saveData();
  render();
  expenseForm.reset();
});

setBudgetBtn.addEventListener('click', () => {
  const newBudget = parseFloat(document.getElementById('budgetAmount').value);
  if (!isNaN(newBudget) && newBudget > 0) {
    budget = newBudget;
    saveData();
    render();
    alert('Budget updated!');
  } else {
    alert('Enter a valid budget amount > 0');
  }
});

resetBtn.addEventListener('click', () => {
  if (confirm('Reset all data? This cannot be undone.')) {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }
});

loadData();