import Chart from 'chart.js/auto';

const balance = document.getElementById('balance');
const money_plus = document.getElementById('total-income');
const money_minus = document.getElementById('total-expense');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const clearBtn = document.getElementById('clear-btn');
const tabBtns = document.querySelectorAll('.tab-btn');
const views = document.querySelectorAll('.view');

const localStorageTransactions = JSON.parse(
  localStorage.getItem('transactions')
);

let transactions =
  localStorage.getItem('transactions') !== null ? localStorageTransactions : [];

let expenseChart = null;

// Add transaction
function addTransaction(e) {
  e.preventDefault();

  if (text.value.trim() === '' || amount.value.trim() === '') {
    alert('Please add a description and amount');
  } else {
    const transaction = {
      id: generateID(),
      text: text.value,
      amount: +amount.value,
      date: new Date().toISOString()
    };

    transactions.push(transaction);

    addTransactionDOM(transaction);

    updateValues();

    updateLocalStorage();
    
    updateChart();

    text.value = '';
    amount.value = '';
  }
}

// Generate random ID
function generateID() {
  return Math.floor(Math.random() * 100000000);
}

// Add transactions to DOM list
function addTransactionDOM(transaction) {
  const sign = transaction.amount < 0 ? '-' : '+';
  const item = document.createElement('li');

  item.classList.add(transaction.amount < 0 ? 'minus' : 'plus');

  item.innerHTML = `
    ${transaction.text} <span>${sign}${Math.abs(
    transaction.amount
  ).toFixed(2)}</span> <button class="delete-btn" onclick="removeTransaction(${
    transaction.id
  })">x</button>
  `;

  list.appendChild(item);
}

// Update the balance, income and expense
function updateValues() {
  const amounts = transactions.map(transaction => transaction.amount);

  const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);

  const income = amounts
    .filter(item => item > 0)
    .reduce((acc, item) => (acc += item), 0)
    .toFixed(2);

  const expense = (
    amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) *
    -1
  ).toFixed(2);

  balance.innerText = `$${total}`;
  money_plus.innerText = `+$${income}`;
  money_minus.innerText = `-$${expense}`;
}

// Remove transaction by ID
window.removeTransaction = function(id) {
  transactions = transactions.filter(transaction => transaction.id !== id);

  updateLocalStorage();

  init();
};

// Update local storage transactions
function updateLocalStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Clear all transactions
function clearAll() {
  if (confirm('Are you sure you want to clear all transactions?')) {
    transactions = [];
    updateLocalStorage();
    init();
  }
}

// Tab Switching logic
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        views.forEach(view => {
            view.classList.remove('active');
            if(view.id === `${target}-view`) {
                view.classList.add('active');
            }
        });

        if(target === 'analytics') {
            updateChart();
        }
    });
});

// Chart logic
function updateChart() {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    
    // Group transactions by category (text) for expenses only
    const expenses = transactions.filter(t => t.amount < 0);
    const categories = {};
    
    expenses.forEach(t => {
        const cat = t.text.trim();
        categories[cat] = (categories[cat] || 0) + Math.abs(t.amount);
    });

    const labels = Object.keys(categories);
    const data = Object.values(categories);

    if (expenseChart) {
        expenseChart.destroy();
    }

    if (labels.length === 0) return;

    expenseChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#6366f1',
                    '#ef4444',
                    '#22c55e',
                    '#f59e0b',
                    '#06b6d4',
                    '#8b5cf6',
                    '#ec4899'
                ],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#f8fafc',
                        padding: 20,
                        font: {
                            family: "'Outfit', sans-serif"
                        }
                    }
                }
            }
        }
    });
}

// Init app
function init() {
  list.innerHTML = '';

  transactions.forEach(addTransactionDOM);
  updateValues();
  if(document.getElementById('analytics-view').classList.contains('active')) {
      updateChart();
  }
}

init();

form.addEventListener('submit', addTransaction);
clearBtn.addEventListener('click', clearAll);
