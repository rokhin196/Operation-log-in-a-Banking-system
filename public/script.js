
const API = '/operations';

async function loadOperations() {
    const response = await fetch(API);
    const data = await response.json();

    const table = document.getElementById('operations');
    table.innerHTML = '';

    data.forEach(operation => {
        table.innerHTML += `
            <tr>
                <td>${operation.id}</td>
                <td>${operation.account_id}</td>
                <td>${operation.operation_type}</td>
                <td>${operation.amount}</td>
                <td>${operation.description || ''}</td>
                <td>
                    <button onclick="editOperation(${operation.id})">
                        Edit
                    </button>
                    <button onclick="deleteOperation(${operation.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}

async function saveOperation() {
    const id = document.getElementById('operationId').value;

    const operation = {
        account_id: Number(document.getElementById('accountId').value),
        operation_type: document.getElementById('operationType').value,
        amount: Number(document.getElementById('amount').value),
        description: document.getElementById('description').value
    };

    if (!operation.account_id || !operation.amount ||
        operation.amount <= 0) {
        alert('Please enter valid account ID and amount');
        return;
    }

    const url = id ? `${API}/${id}` : API;
    const method = id ? 'PUT' : 'POST';

    const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(operation)
    });

    if (!response.ok) {
        alert('Could not save operation');
        return;
    }

    clearForm();
    loadOperations();
}

async function editOperation(id) {
    const response = await fetch(`${API}/${id}`);
    const operation = await response.json();

    document.getElementById('operationId').value = operation.id;
    document.getElementById('accountId').value = operation.account_id;
    document.getElementById('operationType').value = operation.operation_type;
    document.getElementById('amount').value = operation.amount;
    document.getElementById('description').value = operation.description || '';
}

async function deleteOperation(id) {
    if (!confirm('Delete this operation?')) return;

    await fetch(`${API}/${id}`, {
        method: 'DELETE'
    });

    loadOperations();
}

function clearForm() {
    document.getElementById('operationId').value = '';
    document.getElementById('accountId').value = '';
    document.getElementById('operationType').value = 'DEPOSIT';
    document.getElementById('amount').value = '';
    document.getElementById('description').value = '';
}

loadOperations();
