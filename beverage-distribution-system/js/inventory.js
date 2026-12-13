
document.addEventListener("DOMContentLoaded", function () {

    const tableBody = document.getElementById("inventoryTableBody");

    // ADD / EDIT PRODUCT MODAL
    const productModal = document.getElementById("productModal");
    const productForm = document.getElementById("productForm");

    // RESTOCK MODAL
    const restockModal = document.getElementById("restockModal");
    const restockForm = document.getElementById("restockForm");

    const searchInput = document.getElementById("inventorySearch");
    const categoryFilter = document.getElementById("inventoryCategory");
    const stockFilter = document.getElementById("stockFilter");

    let selectedRestockProductId = null;

    // READ FILTER FROM URL
    const urlParams = new URLSearchParams(window.location.search);
    const requestedFilter = urlParams.get("filter");

    if (
        requestedFilter === "Low Stock" ||
        requestedFilter === "Available" ||
        requestedFilter === "Out of Stock"
    ) {
        stockFilter.value = requestedFilter;
    }

    // UPDATE INVENTORY SUMMARY
    function updateSummary() {

        const products = getProducts();

        const totalStock = products.reduce(function (total, product) {
            return total + Number(product.stock);
        }, 0);

        const lowStock = products.filter(function (product) {
            return getStockStatus(product) !== "Available";
        }).length;

        document.getElementById("inventoryTotalProducts").textContent =
            products.length;

        document.getElementById("inventoryTotalStock").textContent =
            totalStock;

        document.getElementById("inventoryLowStock").textContent =
            lowStock;
    }

    // DISPLAY INVENTORY
    function renderInventory() {

        const products = getProducts();

        const search = searchInput.value.toLowerCase();
        const category = categoryFilter.value;
        const stockStatus = stockFilter.value;

        // FILTER PRODUCTS
        const filteredProducts = products.filter(function (product) {

            const matchesSearch =
                product.name.toLowerCase().includes(search);

            const matchesCategory =
                category === "All" || product.category === category;

            const productStatus = getStockStatus(product);

            let matchesStock = true;

            if (stockStatus === "Low Stock") {
                // Include both low-stock and out-of-stock products
                matchesStock = productStatus !== "Available";
            } else if (stockStatus !== "All") {
                matchesStock = productStatus === stockStatus;
            }

            return matchesSearch && matchesCategory && matchesStock;
        });

        // SORT PRODUCTS BY STOCK STATUS
        const sortedProducts = filteredProducts.sort(function (a, b) {

            const statusA = getStockStatus(a);
            const statusB = getStockStatus(b);

            const statusPriority = {
                "Out of Stock": 1,
                "Low Stock": 2,
                "Available": 3
            };

            const priorityDifference =
                statusPriority[statusA] - statusPriority[statusB];

            if (priorityDifference !== 0) {
                return priorityDifference;
            }

            // Within the same status, show the lower stock first
            return Number(a.stock) - Number(b.stock);
        });

        // NO PRODUCTS FOUND
        if (sortedProducts.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-table">
                        No products found.
                    </td>
                </tr>
            `;

            updateSummary();
            return;
        }

        // DISPLAY SORTED PRODUCTS
        tableBody.innerHTML = sortedProducts.map(function (product) {

            const status = getStockStatus(product);

            return `
                <tr>
                    <td>
                        <strong>${escapeHTML(product.name)}</strong>
                    </td>

                    <td>${escapeHTML(product.category)}</td>

                    <td>${money(product.price)}</td>

                    <td>${product.stock}</td>

                    <td>
                        <span class="status-badge ${status.toLowerCase().replaceAll(" ", "-")}">
                            ${status}
                        </span>
                    </td>

                    <td>
                        <div class="table-actions">

                            <button
                                class="small-btn edit-btn"
                                data-id="${product.id}"
                            >
                                Edit
                            </button>

                            <button
                                class="small-btn restock-btn"
                                data-id="${product.id}"
                            >
                                Restock
                            </button>

                        </div>
                    </td>
                </tr>
            `;
        }).join("");

        updateSummary();
    }

    // OPEN PRODUCT MODAL
    function openModal() {
        productModal.classList.add("show");
    }

    // CLOSE PRODUCT MODAL
    function closeModal() {

        productModal.classList.remove("show");
        productForm.reset();

        document.getElementById("productId").value = "";
        document.getElementById("productThreshold").value = 10;

        document.getElementById("modalTitle").textContent =
            "Add New Product";
    }

    // OPEN RESTOCK MODAL
    function openRestockModal(product) {

        selectedRestockProductId = product.id;

        document.getElementById("restockProductName").value =
            product.name;

        document.getElementById("restockCurrentStock").value =
            product.stock + " units";

        document.getElementById("restockQuantity").value = "";

        restockModal.classList.add("show");

        // Focus on quantity input
        setTimeout(function () {
            document.getElementById("restockQuantity").focus();
        }, 100);
    }

    // CLOSE RESTOCK MODAL
    function closeRestockModal() {

        restockModal.classList.remove("show");
        restockForm.reset();

        selectedRestockProductId = null;
    }

    // ADD PRODUCT BUTTON
    document.getElementById("addProductBtn").addEventListener("click", function () {

        closeModal();
        openModal();
    });

    // PRODUCT MODAL CLOSE BUTTONS
    document.getElementById("closeModalBtn").addEventListener("click", closeModal);

    document.getElementById("cancelModalBtn").addEventListener("click", closeModal);

    // RESTOCK MODAL CLOSE BUTTONS
    document.getElementById("closeRestockModalBtn").addEventListener(
        "click",
        closeRestockModal
    );

    document.getElementById("cancelRestockModalBtn").addEventListener(
        "click",
        closeRestockModal
    );

    // CLOSE PRODUCT MODAL WHEN CLICKING OUTSIDE
    productModal.addEventListener("click", function (event) {

        if (event.target === productModal) {
            closeModal();
        }
    });

    // CLOSE RESTOCK MODAL WHEN CLICKING OUTSIDE
    restockModal.addEventListener("click", function (event) {

        if (event.target === restockModal) {
            closeRestockModal();
        }
    });

    // SAVE PRODUCT
    productForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const products = getProducts();

        const idValue = document.getElementById("productId").value;

        const productData = {
            name: document.getElementById("productName").value.trim(),
            category: document.getElementById("productCategory").value,
            price: Number(document.getElementById("productPrice").value),
            stock: Number(document.getElementById("productStock").value),
            threshold: Number(document.getElementById("productThreshold").value)
        };

        if (
            !productData.name ||
            !productData.category ||
            !Number.isFinite(productData.price) ||
            productData.price <= 0 ||
            !Number.isInteger(productData.stock) ||
            productData.stock < 0 ||
            !Number.isInteger(productData.threshold) ||
            productData.threshold < 0
        ) {
            showToast("Please enter valid product information.", "error");
            return;
        }

        if (idValue) {

            const productId = Number(idValue);

            const productIndex = products.findIndex(function (product) {
                return product.id === productId;
            });

            if (productIndex !== -1) {

                products[productIndex] = {
                    ...products[productIndex],
                    ...productData
                };
            }

            showToast("Product updated successfully!");

        } else {

            const newProduct = {
                id: Date.now(),
                ...productData
            };

            products.push(newProduct);

            showToast("Product added successfully!");
        }

        saveProducts(products);

        closeModal();
        renderInventory();
    });

    // SAVE RESTOCKED QUANTITY
    restockForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (selectedRestockProductId === null) {
            return;
        }

        const quantityInput =
            document.getElementById("restockQuantity");

        const amount = Number(quantityInput.value);

        // VALIDATE QUANTITY
        if (
            !Number.isSafeInteger(amount) ||
            amount <= 0
        ) {
            showToast(
                "Please enter a valid positive whole number.",
                "error"
            );

            quantityInput.focus();
            return;
        }

        const products = getProducts();

        const product = products.find(function (item) {
            return item.id === selectedRestockProductId;
        });

        if (!product) {

            closeRestockModal();

            showToast("Product could not be found.", "error");
            return;
        }

        const newStock = Number(product.stock) + amount;

        if (!Number.isSafeInteger(newStock)) {

            showToast(
                "The resulting stock quantity is too large.",
                "error"
            );

            quantityInput.focus();
            return;
        }

        // UPDATE PRODUCT STOCK
        product.stock = newStock;

        saveProducts(products);

        closeRestockModal();

        // REFRESH INVENTORY AND SUMMARY
        renderInventory();

        showToast("Stock successfully updated!");
    });

    // EDIT AND RESTOCK BUTTONS
    tableBody.addEventListener("click", function (event) {

        const editButton = event.target.closest(".edit-btn");
        const restockButton = event.target.closest(".restock-btn");

        const products = getProducts();

        // EDIT PRODUCT
        if (editButton) {

            const productId = Number(editButton.dataset.id);

            const product = products.find(function (item) {
                return item.id === productId;
            });

            if (!product) return;

            document.getElementById("productId").value = product.id;
            document.getElementById("productName").value = product.name;
            document.getElementById("productCategory").value = product.category;
            document.getElementById("productPrice").value = product.price;
            document.getElementById("productStock").value = product.stock;
            document.getElementById("productThreshold").value = product.threshold;

            document.getElementById("modalTitle").textContent =
                "Edit Product";

            openModal();
        }

        // RESTOCK PRODUCT
        if (restockButton) {

            const productId = Number(restockButton.dataset.id);

            const product = products.find(function (item) {
                return item.id === productId;
            });

            if (!product) return;

            openRestockModal(product);
        }
    });

    // SEARCH AND FILTER EVENTS
    searchInput.addEventListener("input", renderInventory);
    categoryFilter.addEventListener("change", renderInventory);
    stockFilter.addEventListener("change", renderInventory);

    // INITIAL DISPLAY
    renderInventory();

});
