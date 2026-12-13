
const DEFAULT_PRODUCTS = [
    {
        id: 1,
        name: "Coca-Cola 1.5L",
        category: "Soft Drinks",
        price: 85,
        stock: 35,
        threshold: 10
    },
    {
        id: 2,
        name: "Sprite 1.5L",
        category: "Soft Drinks",
        price: 82,
        stock: 25,
        threshold: 10
    },
    {
        id: 3,
        name: "Royal 1.5L",
        category: "Soft Drinks",
        price: 82,
        stock: 8,
        threshold: 10
    },
    {
        id: 4,
        name: "Wilkins Distilled Water 1L",
        category: "Water",
        price: 25,
        stock: 50,
        threshold: 10
    },
    {
        id: 5,
        name: "Nature's Spring 500ml",
        category: "Water",
        price: 15,
        stock: 5,
        threshold: 10
    },
    {
        id: 6,
        name: "Minute Maid Orange 1L",
        category: "Juice",
        price: 75,
        stock: 20,
        threshold: 10
    },
    {
        id: 7,
        name: "Zesto Orange",
        category: "Juice",
        price: 10,
        stock: 60,
        threshold: 10
    },
    {
        id: 8,
        name: "Red Bull 250ml",
        category: "Energy Drinks",
        price: 75,
        stock: 15,
        threshold: 5
    }
];

function initializeData() {
    if (localStorage.getItem("bd_products") === null) {
        localStorage.setItem(
            "bd_products",
            JSON.stringify(DEFAULT_PRODUCTS)
        );
    }

    if (localStorage.getItem("bd_transactions") === null) {
        localStorage.setItem("bd_transactions", JSON.stringify([]));
    }
}

function getProducts() {
    initializeData();
    return JSON.parse(localStorage.getItem("bd_products")) || [];
}

function saveProducts(products) {
    localStorage.setItem("bd_products", JSON.stringify(products));
}

function getTransactions() {
    initializeData();
    return JSON.parse(localStorage.getItem("bd_transactions")) || [];
}

function saveTransactions(transactions) {
    localStorage.setItem(
        "bd_transactions",
        JSON.stringify(transactions)
    );
}

function money(amount) {
    return Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP"
    });
}

function today() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateValue) {
    if (!dateValue) return "-";

    return new Date(dateValue).toLocaleDateString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function formatDateTime(dateValue) {
    if (!dateValue) return "-";

    return new Date(dateValue).toLocaleString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}

function getStockStatus(product) {
    if (Number(product.stock) <= 0) {
        return "Out of Stock";
    }

    if (Number(product.stock) <= Number(product.threshold)) {
        return "Low Stock";
    }

    return "Available";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}

// Initialize the sample data when this file loads
initializeData();
