// =================================================================
// 0. MOCK AUTHENTICATION CHECK
// This simulates requiring a login before accessing the main page.
// =================================================================
const MOCK_IS_LOGGED_IN = localStorage.getItem('isLoggedIn');

if (MOCK_IS_LOGGED_IN !== 'true') {
    // If the user hasn't "logged in" in this browser session, redirect them.
    window.location.href = 'login.html';
}


// =================================================================
// 1. GLOBAL VARIABLES AND ELEMENT SELECTION
// =================================================================
const form = document.getElementById('transactionForm');
const transactionList = document.getElementById('transactionList');
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpensesEl = document.getElementById('totalExpenses');
// Canvas elements must exist in index.html to avoid "null" errors
const myChartCanvas = document.getElementById('myChart');
const categoryChartCanvas = document.getElementById('categoryChart'); 
// Add this to your Global Variables section
const exportReportBtn = document.getElementById('exportReport');

let totalIncome = 0;
let totalExpenses = 0;
let transactions = [];
let myChart;
let categoryChart; 


// =================================================================
// 2. CHART FUNCTIONS (Must be defined before they are called)
// =================================================================

// Function for the Income vs Expense Bar Chart
function updateChart() {
    const data = {
        labels: ['Total Income', 'Total Expenses'],
        datasets: [{
            label: 'Financial Overview',
            data: [totalIncome, totalExpenses],
            backgroundColor: [
                'rgba(40, 167, 69, 0.7)', // Green for income
                'rgba(220, 53, 69, 0.7)' // Red for expenses
            ],
            borderColor: [
                'rgba(40, 167, 69, 1)',
                'rgba(220, 53, 69, 1)'
            ],
            borderWidth: 1
        }]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true
            }
        },
        plugins: {
            legend: {
                display: false
            }
        }
    };

    if (myChart) {
        myChart.destroy();
    }
    
    // Only create chart if the canvas element exists (prevents error if not present)
    if (myChartCanvas) {
         myChart = new Chart(myChartCanvas.getContext('2d'), {
            type: 'bar',
            data: data,
            options: options
        });
    }
}

// Function for the Expense Breakdown Pie Chart
function updateCategoryChart() {
    const expenseCategories = {};

    // Tally up total expenses per category
    transactions.forEach(t => {
        if (t.type === 'expense') {
            const cat = t.category || 'Uncategorized';
            expenseCategories[cat] = (expenseCategories[cat] || 0) + t.amount;
        }
    });

    const labels = Object.keys(expenseCategories);
    const data = Object.values(expenseCategories);

    const backgroundColors = labels.map((_, index) => {
        const color = `hsl(${index * 60}, 70%, 50%)`; 
        return color;
    });

    const chartData = {
        labels: labels,
        datasets: [{
            data: data,
            backgroundColor: backgroundColors,
        }]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'right',
            },
            title: {
                display: true,
                text: 'Expense Breakdown by Category'
            }
        }
    };

    if (categoryChart) {
        categoryChart.destroy();
    }
    
    // Only create chart if the canvas element exists
    if (categoryChartCanvas) {
        categoryChart = new Chart(categoryChartCanvas.getContext('2d'), {
            type: 'pie',
            data: chartData,
            options: options
        });
    }
}
// =========================================================================
//                          function to export pdf
// =========================================================================  

// Function to generate and export PDF report
function exportPDF() {
    // Use the jsPDF window object provided by the library
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Starting coordinates and line height
    let y = 10;
    const lineHeight = 7;

    // Title and Totals
    doc.setFontSize(18);
    doc.text('Financial Tracker Report', 10, y);
    y += lineHeight;

    doc.setFontSize(12);
    doc.text(`Total Income: $${totalIncome.toFixed(2)}`, 10, y);
    y += lineHeight;
    doc.text(`Total Expenses: $${totalExpenses.toFixed(2)}`, 10, y);
    y += lineHeight * 2;

    // Transaction History Title
    doc.setFontSize(14);
    doc.text('Transaction History:', 10, y);
    y += lineHeight;

    // Column Headers
    doc.setFontSize(10);
    doc.text('Type', 10, y);
    doc.text('Amount', 40, y);
    doc.text('Category', 70, y);
    doc.text('Description', 110, y);
    y += lineHeight;

    // Draw a line separator
    doc.line(10, y - 1, 200, y - 1); // x1, y1, x2, y2

    // Loop through all transactions
    doc.setFontSize(9);
    transactions.forEach(t => {
        // Check if we need a new page
        if (y > 280) {
            doc.addPage();
            y = 10; // Reset y-coordinate for the new page
        }

        // Set text color based on type
        const color = t.type === 'income' ? [40, 167, 69] : [220, 53, 69]; // RGB values
        doc.setTextColor(color[0], color[1], color[2]);

        // Add transaction details
        doc.text(t.type, 10, y);
        doc.text(`$${t.amount.toFixed(2)}`, 40, y);
        doc.text(t.category, 70, y);
        doc.text(t.description, 110, y);

        y += lineHeight;
    });

    // Save the PDF file
    doc.save('financial_report.pdf');
}

// =================================================================
// 3. DATA LOADING FUNCTION
// =================================================================

function loadTransactions() {
    const storedTransactions = localStorage.getItem('transactions');

    if (storedTransactions) {
        transactions = JSON.parse(storedTransactions);

        transactions.forEach(transaction => {
            // 1. Recalculate Totals
            if (transaction.type === 'income') {
                totalIncome += transaction.amount;
            } else {
                totalExpenses += transaction.amount;
            }

            // 2. Display Transaction in History List
            const li = document.createElement('li');
            li.innerHTML = `
                <strong>${transaction.type}</strong>: $${transaction.amount.toFixed(2)} - 
                <span>${transaction.category}</span> - 
                <em>${transaction.description}</em>
            `;
            li.classList.add(transaction.type);
            transactionList.appendChild(li);
        });
        
        // 3. Update Dashboard Totals
        totalIncomeEl.textContent = `$${totalIncome.toFixed(2)}`;
        totalExpensesEl.textContent = `$${totalExpenses.toFixed(2)}`;
        
        // 4. Update Charts
        updateChart();
        updateCategoryChart();
    }
}


// =================================================================
// 4. EVENT LISTENERS AND INITIALIZATION
// =================================================================

form.addEventListener('submit', function(event) {
    event.preventDefault();

    // Get the values from the form inputs
    const type = document.getElementById('transactionType').value;
    const amount = document.getElementById('transactionAmount').value;
    const category = document.getElementById('transactionCategory').value;
    const description = document.getElementById('transactionDescription').value;

    // Convert amount to a number
    const transactionAmount = parseFloat(amount);
    
    // 1. Update Global Totals
    if (type === 'income') {
        totalIncome += transactionAmount;
    } else {
        totalExpenses += transactionAmount;
    }

    // 2. Create and Save Transaction Object
    const transaction = {
        type: type,
        amount: transactionAmount,
        category: category,
        description: description,
    };
    transactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));

    // 3. Update Dashboard Totals on page
    totalIncomeEl.textContent = `$${totalIncome.toFixed(2)}`;
    totalExpensesEl.textContent = `$${totalExpenses.toFixed(2)}`;

    // 4. Update Charts
    updateChart();
    updateCategoryChart();

    // 5. Create and Display List Item
    const li = document.createElement('li');
    li.innerHTML = `
        <strong>${type}</strong>: $${transactionAmount.toFixed(2)} -
        <span>${category}</span> -
        <em>${description}</em>
    `;
    li.classList.add(type);
    transactionList.appendChild(li);

    // 6. Reset the form
    form.reset();
});
// Add event listener for the export button
exportReportBtn.addEventListener('click', exportPDF);

// Run this on page load
loadTransactions();
updateChart();
updateCategoryChart();