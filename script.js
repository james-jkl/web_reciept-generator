const itemsContainer = document.getElementById('itemsContainer');

let items = [
  { desc: 'Roasted Coffee Beans (1kg)', qty: 1, price: 18.00 },
  { desc: 'Espresso Cup', qty: 2, price: 3.50 }
];

function generateReceiptId() {
  return 'REC-' + Math.floor(100000 + Math.random() * 900000);
}

function initDefaults() {
  document.getElementById('receiptNum').value = generateReceiptId();
  document.getElementById('receiptDate').valueAsDate = new Date();
}

function formatMoney(num) {
  return '$' + Number(num || 0).toFixed(2);
}

function renderItemInputs() {
  itemsContainer.innerHTML = '';
  items.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'item-row';
    row.innerHTML = `
      <input type="text" placeholder="Item description" value="${item.desc}" data-idx="${index}" data-field="desc" />
      <input type="number" min="1" value="${item.qty}" data-idx="${index}" data-field="qty" />
      <input type="number" min="0" step="0.01" value="${item.price}" data-idx="${index}" data-field="price" />
      <button type="button" class="btn-remove" data-idx="${index}">✕</button>
    `;
    itemsContainer.appendChild(row);
  });
  updatePreview();
}

function updatePreview() {
  document.getElementById('pBizName').textContent = document.getElementById('bizName').value || 'Business Name';
  document.getElementById('pBizAddress').textContent = document.getElementById('bizAddress').value;
  document.getElementById('pBizContact').textContent = document.getElementById('bizContact').value;
  document.getElementById('pReceiptNum').textContent = document.getElementById('receiptNum').value;
  document.getElementById('pDate').textContent = document.getElementById('receiptDate').value;
  document.getElementById('pCustName').textContent = document.getElementById('custName').value || 'Walk-in Customer';
  document.getElementById('pPayMethod').textContent = document.getElementById('payMethod').value;

  const pItemsBody = document.getElementById('pItemsBody');
  pItemsBody.innerHTML = '';
  let subtotal = 0;

  items.forEach(item => {
    const lineTotal = (Number(item.qty) || 0) * (Number(item.price) || 0);
    subtotal += lineTotal;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.desc || 'Item'}</td>
      <td class="num">${item.qty}</td>
      <td class="num">${formatMoney(item.price)}</td>
      <td class="num">${formatMoney(lineTotal)}</td>
    `;
    pItemsBody.appendChild(tr);
  });

  const discount = Number(document.getElementById('discountAmt').value) || 0;
  const taxRate = Number(document.getElementById('taxRate').value) || 0;
  const taxableAmount = Math.max(0, subtotal - discount);
  const taxAmount = taxableAmount * (taxRate / 100);
  const grandTotal = taxableAmount + taxAmount;

  document.getElementById('pSubtotal').textContent = formatMoney(subtotal);
  document.getElementById('pDiscount').textContent = '-' + formatMoney(discount);
  document.getElementById('pTaxLabel').textContent = taxRate;
  document.getElementById('pTax').textContent = formatMoney(taxAmount);
  document.getElementById('pGrandTotal').textContent = formatMoney(grandTotal);
}

// Event Listeners
itemsContainer.addEventListener('input', (e) => {
  const idx = e.target.dataset.idx;
  const field = e.target.dataset.field;
  if (idx !== undefined && field) {
    items[idx][field] = e.target.value;
    updatePreview();
  }
});

itemsContainer.addEventListener('click', (e) => {
  if (e.target.classList.contains('btn-remove')) {
    const idx = e.target.dataset.idx;
    items.splice(idx, 1);
    renderItemInputs();
  }
});

document.getElementById('addItemBtn').addEventListener('click', () => {
  items.push({ desc: '', qty: 1, price: 0 });
  renderItemInputs();
});

document.getElementById('printBtn').addEventListener('click', () => {
  window.print();
});

document.getElementById('resetBtn').addEventListener('click', () => {
  items = [{ desc: '', qty: 1, price: 0 }];
  document.getElementById('custName').value = '';
  document.getElementById('discountAmt').value = 0;
  initDefaults();
  renderItemInputs();
});

document.querySelectorAll('.editor-panel input, .editor-panel select').forEach(el => {
  el.addEventListener('input', updatePreview);
});

// Initialize App
initDefaults();
renderItemInputs();
