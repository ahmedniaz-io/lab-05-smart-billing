const STORAGE_KEY = "smart_billing_items_v1";

let items = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const itemForm = document.getElementById("itemForm");
const itemNameInput = document.getElementById("itemName");
const itemPriceInput = document.getElementById("itemPrice");
const itemQtyInput = document.getElementById("itemQty");
const errorBox = document.getElementById("errorBox");

const billBody = document.getElementById("billBody");
const discountInput = document.getElementById("discountPercent");
const taxInput = document.getElementById("taxPercent");

const subtotalText = document.getElementById("subtotalText");
const discountText = document.getElementById("discountText");
const taxText = document.getElementById("taxText");
const grandTotalText = document.getElementById("grandTotalText");

const printBtn = document.getElementById("printBtn");
const clearBtn = document.getElementById("clearBtn");

function formatMoney(amount) {
  return "Rs. " + Number(amount || 0).toFixed(2);
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.style.display = "block";
}

function hideError() {
  errorBox.textContent = "";
  errorBox.style.display = "none";
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function calculateTotals() {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  let discountRate = parseFloat(discountInput.value);
  let taxRate = parseFloat(taxInput.value);

  if (isNaN(discountRate) || discountRate < 0) discountRate = 0;
  if (discountRate > 100) discountRate = 100;

  if (isNaN(taxRate) || taxRate < 0) taxRate = 0;
  if (taxRate > 100) taxRate = 100;

  const discountAmount = (subtotal * discountRate) / 100;
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = (taxableAmount * taxRate) / 100;
  const grandTotal = taxableAmount + taxAmount;

  subtotalText.textContent = formatMoney(subtotal);
  discountText.textContent = "- " + formatMoney(discountAmount);
  taxText.textContent = "+ " + formatMoney(taxAmount);
  grandTotalText.textContent = formatMoney(grandTotal);
}

function renderTable() {
  billBody.innerHTML = "";

  if (items.length === 0) {
    billBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; color:#94a3b8;">No items added yet.</td>
      </tr>
    `;
    calculateTotals();
    return;
  }

  items.forEach((item, index) => {
    const lineTotal = item.price * item.qty;
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${item.name}</td>
      <td>${formatMoney(item.price)}</td>
      <td>${item.qty}</td>
      <td>${formatMoney(lineTotal)}</td>
      <td class="del-col">
        <button type="button" class="btn btn-danger" data-index="${index}">Delete</button>
      </td>
    `;

    billBody.appendChild(row);
  });

  calculateTotals();
}

itemForm.addEventListener("submit", function (event) {
  event.preventDefault();
  hideError();

  const name = itemNameInput.value.trim();
  const price = parseFloat(itemPriceInput.value);
  const qty = parseInt(itemQtyInput.value, 10);

  if (!name) {
    showError("Please enter an item name.");
    itemNameInput.focus();
    return;
  }

  if (isNaN(price) || price <= 0) {
    showError("Please enter a valid unit price greater than 0.");
    itemPriceInput.focus();
    return;
  }

  if (isNaN(qty) || qty < 1) {
    showError("Quantity must be at least 1.");
    itemQtyInput.focus();
    return;
  }

  items.push({ name, price, qty });
  saveItems();
  renderTable();

  itemForm.reset();
  itemQtyInput.value = 1;
  itemNameInput.focus();
});

billBody.addEventListener("click", function (event) {
  if (event.target.matches("button[data-index]")) {
    const idx = parseInt(event.target.getAttribute("data-index"), 10);
    items.splice(idx, 1);
    saveItems();
    renderTable();
  }
});

discountInput.addEventListener("input", calculateTotals);
taxInput.addEventListener("input", calculateTotals);

clearBtn.addEventListener("click", function () {
  items = [];
  saveItems();
  renderTable();
});

printBtn.addEventListener("click", function () {
  window.print();
});

renderTable();