document.addEventListener('DOMContentLoaded', () => {
    const cards = document.getElementById('productCards');
    const table = document.getElementById('productTable');
    const buttons = document.querySelectorAll('.view-button');

    buttons.forEach((button) => {
        button.addEventListener('click', () => {
            const showTable = button.dataset.view === 'table';
            if (cards) cards.hidden = showTable;
            if (table) table.hidden = !showTable;
            buttons.forEach((item) => {
                const selected = item === button;
                item.classList.toggle('active', selected);
                item.setAttribute('aria-pressed', String(selected));
            });
        });
    });
});
