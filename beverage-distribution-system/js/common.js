
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const loginError = document.getElementById("loginError");

    // LOGIN PAGE
    if (loginForm) {

        // Redirect logged-in users to the dashboard
        if (sessionStorage.getItem("bd_loggedIn") === "true") {
            window.location.replace("dashboard.html");
            return;
        }

        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const email = document.getElementById("username").value.trim();
            const password = document.getElementById("password").value;

            if (email === "" || password.trim() === "") {
                loginError.textContent =
                    "Please enter both your email and password.";
                return;
            }

            // No fixed account credentials are required
            sessionStorage.setItem("bd_loggedIn", "true");
            sessionStorage.setItem("bd_userEmail", email);

            window.location.href = "dashboard.html";
        });

        return;
    }

    // PROTECT SYSTEM PAGES
    if (sessionStorage.getItem("bd_loggedIn") !== "true") {
        window.location.replace("login.html");
        return;
    }

    // DISPLAY LOGGED-IN USER
    const userEmail = document.getElementById("userEmail");
    const savedEmail = sessionStorage.getItem("bd_userEmail");

    if (userEmail && savedEmail) {
        userEmail.textContent = savedEmail;
    }

    // ACTIVE NAVIGATION
    const currentPage = window.location.pathname.split("/").pop();

    document.querySelectorAll(".nav-link").forEach(function (link) {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        }
    });

    // LOGOUT
    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            sessionStorage.removeItem("bd_loggedIn");
            sessionStorage.removeItem("bd_userEmail");

            window.location.href = "login.html";
        });
    }
});

// TOAST NOTIFICATION
function showToast(message, type = "success") {

    let toast = document.getElementById("toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.className = "toast show " + type;

    clearTimeout(toast.timeoutId);

    toast.timeoutId = setTimeout(function () {
        toast.classList.remove("show");
    }, 3000);
}
