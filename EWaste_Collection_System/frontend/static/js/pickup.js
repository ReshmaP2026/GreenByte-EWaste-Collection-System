// Pickup Scheduling and List Table Actions

document.addEventListener('DOMContentLoaded', () => {
    // 1. Block past dates in pickup requests
    const dateInput = document.querySelector('input[type="date"][name="date"]');
    if (dateInput) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const minDate = `${yyyy}-${mm}-${dd}`;
        dateInput.setAttribute('min', minDate);
    }

    // 2. Action confirmation dialogues
    const confirmActions = document.querySelectorAll('.confirm-action');
    confirmActions.forEach(element => {
        element.addEventListener('click', (e) => {
            const message = element.dataset.confirmMessage || 'Are you sure you want to perform this action?';
            if (!confirm(message)) {
                e.preventDefault();
            }
        });
    });

    // 3. Dynamic client-side search filtering for tables
    const searchBar = document.getElementById('tableSearch');
    const targetTable = document.querySelector('.table-custom');
    if (searchBar && targetTable) {
        searchBar.addEventListener('keyup', (e) => {
            const searchTerm = e.target.value.toLowerCase().trim();
            const rows = targetTable.querySelectorAll('tbody tr');
            
            rows.forEach(row => {
                // Skip header row if it is in tbody, but standard table structure has theader/tbody
                const cells = row.querySelectorAll('td');
                let found = false;
                
                cells.forEach(cell => {
                    if (cell.textContent.toLowerCase().includes(searchTerm)) {
                        found = true;
                    }
                });

                if (found) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }
});
