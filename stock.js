let inventory = JSON.parse(localStorage.getItem('stockManagerData')) || [];
let currentFilter = 'All';

const tableBody = document.getElementById('inventory-table-body');
const itemForm = document.getElementById('itemForm');
const modalElement = document.getElementById('itemModal');
const bootstrapModal = new bootstrap.Modal(modalElement);

document.addEventListener('DOMContentLoaded', renderTable);
itemForm.addEventListener('submit', handleFormSubmit);

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        
        currentFilter = e.currentTarget.getAttribute('data-category');
        document.getElementById('current-category-title').innerText = currentFilter === 'All' ? 'Inventory Overview' : currentFilter;
        renderTable();
    });
});

function renderTable() {
    tableBody.innerHTML = '';
    
    const filteredData = currentFilter === 'All' 
        ? inventory 
        : inventory.filter(item => item.category === currentFilter);

    if(filteredData.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" class="text-center py-5 text-muted">No items found. Time to stock up! 🛒</td></tr>`;
        return;
    }

    filteredData.forEach((item, index) => {
        const isLowStock = parseInt(item.quantity) <= parseInt(item.threshold);
        const statusBadge = isLowStock 
            ? `<span class="badge-custom badge-danger"><i class="bi bi-exclamation-circle-fill me-1"></i> Low Stock</span>`
            : `<span class="badge-custom badge-success"><i class="bi bi-check-circle-fill me-1"></i> Good</span>`;

        // Category Icon Logic
        let catIcon = 'bi-box-seam-fill text-secondary';
        if(item.category === 'Kitchen Grocery') catIcon = 'bi-basket-fill text-warning';
        if(item.category === 'Sanitary') catIcon = 'bi-droplet-fill text-info';

        const row = document.createElement('tr');
        // Add animation class and dynamic delay for the cascade effect
        row.className = 'row-anim';
        row.style.animationDelay = `${index * 0.1}s`;
        
        row.innerHTML = `
            <td class="ps-4 fw-bold text-dark"><i class="bi ${catIcon} me-2 opacity-75"></i>${item.name}</td>
            <td><span class="text-muted fw-medium">${item.category}</span></td>
            <td><span class="fw-bold fs-5">${item.quantity}</span> <span class="text-muted small">${item.unit}</span></td>
            <td>${statusBadge}</td>
            <td class="text-end pe-4">
                <button class="btn action-btn text-primary border-0 shadow-sm me-1 bg-light" onclick="editItem('${item.id}')">
                    <i class="bi bi-pencil-fill"></i>
                </button>
                <button class="btn action-btn text-danger border-0 shadow-sm bg-light" onclick="deleteItem('${item.id}')">
                    <i class="bi bi-trash3-fill"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function handleFormSubmit(e) {
    e.preventDefault();
    const idField = document.getElementById('itemId').value;
    const newItem = {
        id: idField ? idField : Date.now().toString(),
        name: document.getElementById('itemName').value,
        category: document.getElementById('itemCategory').value,
        quantity: document.getElementById('itemQuantity').value,
        unit: document.getElementById('itemUnit').value,
        threshold: document.getElementById('itemThreshold').value
    };

    if (idField) {
        const index = inventory.findIndex(item => item.id === idField);
        inventory[index] = newItem;
    } else {
        inventory.push(newItem);
    }

    saveData();
    renderTable();
    bootstrapModal.hide();
    itemForm.reset();
}

function editItem(id) {
    const item = inventory.find(i => i.id === id);
    if (!item) return;

    document.getElementById('modalTitle').innerText = "Edit Stock Item";
    document.getElementById('itemId').value = item.id;
    document.getElementById('itemName').value = item.name;
    document.getElementById('itemCategory').value = item.category;
    document.getElementById('itemQuantity').value = item.quantity;
    document.getElementById('itemUnit').value = item.unit;
    document.getElementById('itemThreshold').value = item.threshold;

    bootstrapModal.show();
}

function deleteItem(id) {
    if(confirm("Are you sure you want to delete this item?")) {
        // Find row visually to animate it out before deleting from array
        const rowToDelete = event.target.closest('tr');
        rowToDelete.style.transform = 'scale(0.9)';
        rowToDelete.style.opacity = '0';
        
        setTimeout(() => {
            inventory = inventory.filter(item => item.id !== id);
            saveData();
            renderTable();
        }, 300); // Wait for transition to finish
    }
}

function clearForm() {
    document.getElementById('modalTitle').innerText = "Add Stock Item";
    document.getElementById('itemId').value = "";
    itemForm.reset();
}

function saveData() {
    localStorage.setItem('stockManagerData', JSON.stringify(inventory));
}