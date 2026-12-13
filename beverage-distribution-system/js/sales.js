
document.addEventListener("DOMContentLoaded", function () {

    let cart = [];

    const productList = document.getElementById("salesProductList");
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const cartCount = document.getElementById("cartCount");
    const confirmSaleBtn = document.getElementById("confirmSaleBtn");

    const productSearch = document.getElementById("productSearch");
    const categoryFilter = document.getElementById("categoryFilter");

    // CART DRAWER ELEMENTS
    const cartSection = document.getElementById("cartSection");
    const cartToggleBtn = document.getElementById("cartToggleBtn");
    const cartDragArea = document.getElementById("cartDragArea");
    const cartPreviewCount = document.getElementById("cartPreviewCount");

    let isCartOpen = false;
    let dragStartY = 0;
    let isDragging = false;

    // INITIALIZE CART DRAWER
    function initializeCartDrawer() {

        if (window.innerWidth <= 768) {
            setCartState(false);
        } else {
            setCartState(true);
        }
    }

    // OPEN OR CLOSE CART
    function setCartState(open) {

        isCartOpen = open;

        if (window.innerWidth <= 768) {

            cartSection.classList.toggle("is-collapsed", !open);
            cartSection.classList.toggle("is-expanded", open);

            cartToggleBtn.textContent = open
                ? "Close Cart"
                : "Open Cart";

            cartToggleBtn.setAttribute(
                "aria-expanded",
                String(open)
            );

        } else {

            cartSection.classList.remove("is-collapsed");
            cartSection.classList.remove("is-expanded");
        }
    }

    // CART OPEN/CLOSE BUTTON
    cartToggleBtn.addEventListener("click", function () {
        setCartState(!isCartOpen);
    });

    // DRAG CART HANDLE
    cartDragArea.addEventListener("pointerdown", function (event) {

        if (window.innerWidth > 768) return;

        dragStartY = event.clientY;
        isDragging = true;

        cartDragArea.setPointerCapture(event.pointerId);
    });

    cartDragArea.addEventListener("pointerup", function (event) {

        if (!isDragging) return;

        const dragDistance = event.clientY - dragStartY;

        if (dragDistance < -35) {
            // Dragged upward
            setCartState(true);

        } else if (dragDistance > 35) {
            // Dragged downward
            setCartState(false);
        }

        isDragging = false;
    });

    cartDragArea.addEventListener("pointercancel", function () {
        isDragging = false;
    });

    // HANDLE SCREEN RESIZING
    window.addEventListener("resize", function () {

        if (window.innerWidth > 768) {
            setCartState(true);
        } else if (!cartSection.classList.contains("is-expanded")) {
            setCartState(false);
        }
    });

    // DISPLAY PRODUCTS
    function renderProducts() {

        const products = getProducts();

        const search = productSearch.value.toLowerCase();
        const category = categoryFilter.value;

        const filteredProducts = products.filter(function (product) {

            const matchesSearch =
                product.name.toLowerCase().includes(search);

            const matchesCategory =
                category === "All" || product.category === category;

            return matchesSearch && matchesCategory;
        });

        if (filteredProducts.length === 0) {
            productList.innerHTML =
                '<p class="empty-message">No products found.</p>';
            return;
        }

        productList.innerHTML = filteredProducts.map(function (product) {

            const status = getStockStatus(product);
            const outOfStock = Number(product.stock) <= 0;

            return `
                <div class="sales-product-card">

                    <div class="product-category">
                        ${escapeHTML(product.category)}
                    </div>

                    <h3>${escapeHTML(product.name)}</h3>

                    <p class="product-price">${money(product.price)}</p>

                    <div class="product-stock">
                        <span>Stock:</span>
                        <strong>${product.stock}</strong>
                    </div>

                    <span class="status-badge ${status.toLowerCase().replaceAll(" ", "-")}">
                        ${status}
                    </span>

                    <button
                        class="add-cart-btn"
                        data-id="${product.id}"
                        ${outOfStock ? "disabled" : ""}
                    >
                        ${outOfStock ? "Out of Stock" : "Add to Cart"}
                    </button>

                </div>
            `;
        }).join("");
    }

    // ADD PRODUCT TO CART
    productList.addEventListener("click", function (event) {

        const button = event.target.closest(".add-cart-btn");

        if (!button) return;

        const productId = Number(button.dataset.id);

        const product = getProducts().find(function (item) {
            return item.id === productId;
        });

        if (!product || product.stock <= 0) {
            showToast("This product is out of stock.", "error");
            return;
        }

        const existingItem = cart.find(function (item) {
            return item.id === productId;
        });

        if (existingItem) {

            if (existingItem.quantity >= product.stock) {
                showToast("Not enough stock available.", "error");
                return;
            }

            existingItem.quantity++;

        } else {

            cart.push({
                id: product.id,
                name: product.name,
                price: Number(product.price),
                quantity: 1
            });
        }

        renderCart();
    });

    // DISPLAY CART
    function renderCart() {

        if (cart.length === 0) {

            cartItems.innerHTML =
                '<p class="empty-message">No products selected.</p>';

            cartTotal.textContent = money(0);
            cartCount.textContent = "0 items";
            cartPreviewCount.textContent = "0 items";

            confirmSaleBtn.disabled = true;

            return;
        }

        cartItems.innerHTML = cart.map(function (item) {

            return `
                <div class="cart-item">

                    <div class="cart-item-info">
                        <strong>${escapeHTML(item.name)}</strong>
                        <p>${money(item.price)} each</p>
                    </div>

                    <div class="quantity-controls">
                        <button
                            class="quantity-btn"
                            data-id="${item.id}"
                            data-action="decrease"
                            aria-label="Decrease quantity"
                        >−</button>

                        <span>${item.quantity}</span>

                        <button
                            class="quantity-btn"
                            data-id="${item.id}"
                            data-action="increase"
                            aria-label="Increase quantity"
                        >+</button>
                    </div>

                    <strong>${money(item.price * item.quantity)}</strong>

                </div>
            `;
        }).join("");

        const total = cart.reduce(function (sum, item) {
            return sum + (item.price * item.quantity);
        }, 0);

        const quantity = cart.reduce(function (sum, item) {
            return sum + item.quantity;
        }, 0);

        cartTotal.textContent = money(total);
        cartCount.textContent = quantity + " items";
        cartPreviewCount.textContent = quantity + " items";

        confirmSaleBtn.disabled = false;
    }

    // CHANGE CART QUANTITY
    cartItems.addEventListener("click", function (event) {

        const button = event.target.closest(".quantity-btn");

        if (!button) return;

        const productId = Number(button.dataset.id);
        const action = button.dataset.action;

        const item = cart.find(function (cartItem) {
            return cartItem.id === productId;
        });

        if (!item) return;

        if (action === "increase") {

            const product = getProducts().find(function (product) {
                return product.id === productId;
            });

            if (!product || item.quantity >= product.stock) {
                showToast("Not enough stock available.", "error");
                return;
            }

            item.quantity++;

        } else if (action === "decrease") {

            item.quantity--;

            if (item.quantity <= 0) {
                cart = cart.filter(function (cartItem) {
                    return cartItem.id !== productId;
                });
            }
        }

        renderCart();
    });

    // CLEAR CART
    document.getElementById("clearCartBtn").addEventListener("click", function () {

        cart = [];
        renderCart();

        showToast("Cart cleared.");
    });

    // CONFIRM SALE
    confirmSaleBtn.addEventListener("click", function () {

        if (cart.length === 0) {
            showToast("Please select products first.", "error");
            return;
        }

        const products = getProducts();

        // Validate stock before saving the sale
        for (const item of cart) {

            const product = products.find(function (product) {
                return product.id === item.id;
            });

            if (!product || product.stock < item.quantity) {
                showToast(
                    "Insufficient stock for " + item.name + ".",
                    "error"
                );
                return;
            }
        }

        const total = cart.reduce(function (sum, item) {
            return sum + (item.price * item.quantity);
        }, 0);

        const confirmed = confirm(
            "Confirm this sale?\n\nTotal Amount: " + money(total)
        );

        if (!confirmed) return;

        // Deduct stock
        cart.forEach(function (item) {

            const product = products.find(function (product) {
                return product.id === item.id;
            });

            product.stock -= item.quantity;
        });

        saveProducts(products);

        // Create transaction
        const transactions = getTransactions();

        const transaction = {
            id: "TRX-" + Date.now(),
            date: today(),
            createdAt: new Date().toISOString(),
            items: cart.map(function (item) {
                return {
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    subtotal: item.price * item.quantity
                };
            }),
            total: total,
            recordedBy: sessionStorage.getItem("bd_userEmail") || "User"
        };

        transactions.push(transaction);

        saveTransactions(transactions);

        cart = [];

        renderCart();
        renderProducts();

        // Close cart after successful sale on mobile
        if (window.innerWidth <= 768) {
            setCartState(false);
        }

        showToast("Sale successfully recorded!");
    });

    // SEARCH AND FILTER
    productSearch.addEventListener("input", renderProducts);
    categoryFilter.addEventListener("change", renderProducts);

    // INITIALIZE
    initializeCartDrawer();

    renderProducts();
    renderCart();

});
