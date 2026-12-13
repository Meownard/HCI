document.addEventListener("DOMContentLoaded", function () {

    const products = getProducts();
    const transactions = getTransactions();

    // CURRENT DATE
    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-PH", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    // SALES TODAY
    const todaysTransactions = transactions.filter(function (transaction) {
        return transaction.date === today();
    });

    const salesToday = todaysTransactions.reduce(function (total, transaction) {
        return total + Number(transaction.total);
    }, 0);

    document.getElementById("salesToday").textContent = money(salesToday);

    // PRODUCT COUNT
    document.getElementById("totalProducts").textContent = products.length;

    // TOTAL STOCK
    const totalStock = products.reduce(function (total, product) {
        return total + Number(product.stock);
    }, 0);

    document.getElementById("totalStock").textContent = totalStock;

    // LOW STOCK PRODUCTS
    const lowStockProducts = products.filter(function (product) {
        return getStockStatus(product) !== "Available";
    });

    document.getElementById("lowStockCount").textContent =
        lowStockProducts.length;

    // LOW STOCK LIST
    const lowStockList = document.getElementById("lowStockList");

    if (lowStockProducts.length === 0) {

        lowStockList.innerHTML =
            '<p class="empty-message">All products have sufficient stock.</p>';

    } else {

        lowStockList.innerHTML = lowStockProducts.map(function (product) {

            const status = getStockStatus(product);

            return `
                <div class="alert-item">
                    <div>
                        <strong>${escapeHTML(product.name)}</strong>
                        <p>${escapeHTML(product.category)}</p>
                    </div>

                    <div class="alert-stock">
                        <strong>${product.stock} units</strong>
                        <span class="status-badge ${status.toLowerCase().replaceAll(" ", "-")}">
                            ${status}
                        </span>
                    </div>
                </div>
            `;

        }).join("");
    }

    // RECENT TRANSACTIONS
    const recentTransactions = document.getElementById("recentTransactions");

    const latestTransactions = [...transactions]
        .sort(function (a, b) {
            return new Date(b.createdAt) - new Date(a.createdAt);
        })
        .slice(0, 5);

    if (latestTransactions.length === 0) {

        recentTransactions.innerHTML =
            '<p class="empty-message">No transactions recorded yet.</p>';

    } else {

        recentTransactions.innerHTML = `
            <div class="recent-list">
                ${latestTransactions.map(function (transaction) {
                    return `
                        <div class="recent-item">
                            <div>
                                <strong>${escapeHTML(transaction.id)}</strong>
                                <p>${formatDateTime(transaction.createdAt)}</p>
                            </div>

                            <strong class="recent-amount">
                                ${money(transaction.total)}
                            </strong>
                        </div>
                    `;
                }).join("")}
            </div>
        `;
    }

});