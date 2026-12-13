
document.addEventListener("DOMContentLoaded", function () {

    const tableBody = document.getElementById("historyTableBody");
    const historyCards = document.getElementById("historyCards");

    const historyModal = document.getElementById("historyModal");
    const transactionDetails = document.getElementById("transactionDetails");

    const searchInput = document.getElementById("historySearch");
    const dateFilter = document.getElementById("historyDate");

    const clearFiltersBtn = document.getElementById("clearHistoryFilters");
    const closeModalBtn = document.getElementById("closeHistoryModal");


    // GET RECORDED BY VALUE
    function getRecordedBy(transaction) {
        return transaction.recordedBy ||
               transaction.user ||
               transaction.userEmail ||
               "System";
    }


    // GET ITEM COUNT
    function getItemCount(transaction) {
        return (transaction.items || []).reduce(function (total, item) {
            return total + Number(item.quantity || 0);
        }, 0);
    }


    // UPDATE SUMMARY CARDS
    function updateSummary() {

        const transactions = getTransactions();

        const totalSales = transactions.reduce(function (total, transaction) {
            return total + Number(transaction.total || 0);
        }, 0);

        const todayTransactions = transactions.filter(function (transaction) {
            return transaction.date === today();
        });

        document.getElementById("historyTotalTransactions").textContent =
            transactions.length;

        document.getElementById("historyTotalSales").textContent =
            money(totalSales);

        document.getElementById("historyTodayTransactions").textContent =
            todayTransactions.length;
    }


    // RENDER TRANSACTION TABLE AND MOBILE CARDS
    function renderHistory() {

        const transactions = getTransactions();

        const searchValue = searchInput.value.trim().toLowerCase();
        const selectedDate = dateFilter.value;

        const filteredTransactions = transactions
            .filter(function (transaction) {

                const matchesSearch = String(transaction.id || "")
                    .toLowerCase()
                    .includes(searchValue);

                const matchesDate = !selectedDate ||
                    transaction.date === selectedDate;

                return matchesSearch && matchesDate;
            })
            .sort(function (a, b) {
                return new Date(b.createdAt) - new Date(a.createdAt);
            });


        // EMPTY STATE
        if (filteredTransactions.length === 0) {

            const emptyMessage = `
                <p class="history-empty">
                    No transactions found.
                </p>
            `;

            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-cell">
                        No transactions found.
                    </td>
                </tr>
            `;

            historyCards.innerHTML = emptyMessage;

            return;
        }


        // DESKTOP TABLE
        tableBody.innerHTML = filteredTransactions.map(function (transaction) {

            return `
                <tr>
                    <td>
                        <strong>${escapeHTML(transaction.id)}</strong>
                    </td>

                    <td>
                        ${formatDateTime(transaction.createdAt)}
                    </td>

                    <td>
                        ${getItemCount(transaction)}
                    </td>

                    <td>
                        ${escapeHTML(getRecordedBy(transaction))}
                    </td>

                    <td>
                        <strong>${money(transaction.total)}</strong>
                    </td>

                    <td>
                        <button
                            type="button"
                            class="small-btn view-history-btn"
                            data-id="${escapeHTML(transaction.id)}"
                        >
                            View Details
                        </button>
                    </td>
                </tr>
            `;

        }).join("");


        // MOBILE CARDS
        historyCards.innerHTML = filteredTransactions.map(function (transaction) {

            return `
                <div class="history-card">

                    <div class="history-card-header">
                        <div>
                            <span class="history-card-label">
                                Transaction ID
                            </span>

                            <h3>
                                ${escapeHTML(transaction.id)}
                            </h3>
                        </div>

                        <span class="history-status">
                            Completed
                        </span>
                    </div>

                    <div class="history-card-details">

                        <div class="history-detail-item">
                            <span>Date</span>
                            <strong>
                                ${formatDateTime(transaction.createdAt)}
                            </strong>
                        </div>

                        <div class="history-detail-item">
                            <span>Total Items</span>
                            <strong>
                                ${getItemCount(transaction)}
                            </strong>
                        </div>

                        <div class="history-detail-item">
                            <span>Recorded By</span>
                            <strong>
                                ${escapeHTML(getRecordedBy(transaction))}
                            </strong>
                        </div>

                    </div>

                    <div class="history-card-footer">

                        <div>
                            <span class="history-card-label">
                                Total Amount
                            </span>

                            <h3 class="history-card-total">
                                ${money(transaction.total)}
                            </h3>
                        </div>

                        <button
                            type="button"
                            class="small-btn view-history-btn"
                            data-id="${escapeHTML(transaction.id)}"
                        >
                            View Details
                        </button>

                    </div>

                </div>
            `;

        }).join("");

    }


    // SHOW TRANSACTION DETAILS
    function showTransactionDetails(transaction) {

        const items = transaction.items || [];

        const itemHTML = items.map(function (item) {

            const subtotal = Number(item.subtotal) ||
                Number(item.price) * Number(item.quantity);

            return `
                <div class="history-item-card">

                    <div class="history-item-info">
                        <strong>${escapeHTML(item.name)}</strong>

                        <span>
                            ${item.quantity} × ${money(item.price)}
                        </span>
                    </div>

                    <strong class="history-item-subtotal">
                        ${money(subtotal)}
                    </strong>

                </div>
            `;

        }).join("");


        transactionDetails.innerHTML = `

            <div class="transaction-info-grid">

                <div>
                    <span>Transaction ID</span>
                    <strong>${escapeHTML(transaction.id)}</strong>
                </div>

                <div>
                    <span>Date</span>
                    <strong>${formatDateTime(transaction.createdAt)}</strong>
                </div>

                <div>
                    <span>Recorded By</span>
                    <strong>${escapeHTML(getRecordedBy(transaction))}</strong>
                </div>

                <div>
                    <span>Status</span>
                    <strong class="history-status">Completed</strong>
                </div>

            </div>

            <div class="history-modal-items">

                <h3>Purchased Items</h3>

                <div class="history-item-list">
                    ${itemHTML}
                </div>

            </div>

            <div class="transaction-total">
                <span>Total Amount</span>
                <strong>${money(transaction.total)}</strong>
            </div>

        `;

        historyModal.classList.add("show");
    }


    // VIEW DETAILS BUTTON
    document.addEventListener("click", function (event) {

        const button = event.target.closest(".view-history-btn");

        if (!button) {
            return;
        }

        const transactionId = button.dataset.id;

        const transaction = getTransactions().find(function (item) {
            return String(item.id) === String(transactionId);
        });

        if (transaction) {
            showTransactionDetails(transaction);
        }

    });


    // CLOSE MODAL
    closeModalBtn.addEventListener("click", function () {
        historyModal.classList.remove("show");
    });


    // CLOSE MODAL WHEN CLICKING OUTSIDE
    historyModal.addEventListener("click", function (event) {

        if (event.target === historyModal) {
            historyModal.classList.remove("show");
        }

    });


    // SEARCH FILTER
    searchInput.addEventListener("input", function () {
        renderHistory();
    });


    // DATE FILTER
    dateFilter.addEventListener("change", function () {
        renderHistory();
    });


    // CLEAR FILTERS
    clearFiltersBtn.addEventListener("click", function () {

        searchInput.value = "";
        dateFilter.value = "";

        renderHistory();

    });


    // INITIAL LOAD
    updateSummary();
    renderHistory();

});
