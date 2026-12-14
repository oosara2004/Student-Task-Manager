
// ========================================
// TASKLY - LOGIN
// Account Login & Session Management
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // STORAGE KEYS
    // ========================================

    const USERS_KEY = "taskly-users";
    const PROFILE_KEY = "taskly-profile";
    const SESSION_KEY = "taskly-session";

    // ========================================
    // ELEMENTS
    // ========================================

    const loginForm = document.getElementById("loginForm");

    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const rememberCheckbox = document.getElementById("rememberMe");

    const loginButton = document.getElementById("loginButton");
    const loginMessage = document.getElementById("loginMessage");

    const forgotPasswordLink = document.getElementById("forgotPasswordLink");

    if (!loginForm) return;

    // ========================================
    // STORAGE FUNCTIONS
    // ========================================

    function getUsers() {
        try {
            return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        } catch (error) {
            console.error("Could not read registered users:", error);
            return [];
        }
    }

    // ========================================
    // PASSWORD HASHING
    // Must match register.js
    // ========================================

    async function hashPassword(password) {
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error(
                "Secure password verification is unavailable. Please open Taskly using Live Server or localhost."
            );
        }

        const encoder = new TextEncoder();
        const data = encoder.encode(password);

        const hashBuffer = await crypto.subtle.digest("SHA-256", data);

        const hashArray = Array.from(new Uint8Array(hashBuffer));

        return hashArray
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");
    }

    // ========================================
    // MESSAGE DISPLAY
    // ========================================

    function showMessage(message, type = "error") {
        loginMessage.textContent = message;
        loginMessage.className = `auth-message ${type}`;
        loginMessage.style.display = "block";
    }

    function clearMessage() {
        loginMessage.textContent = "";
        loginMessage.className = "auth-message";
        loginMessage.style.display = "none";
    }

    // ========================================
    // INPUT VALIDATION
    // ========================================

    function validateForm() {
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email || !password) {
            showMessage("Please enter your email and password.");
            return false;
        }

        if (!emailInput.checkValidity()) {
            showMessage("Please enter a valid email address.");
            emailInput.focus();
            return false;
        }

        return true;
    }

    // ========================================
    // LOGIN
    // ========================================

    loginForm.addEventListener("submit", async event => {
        event.preventDefault();

        clearMessage();

        if (!validateForm()) return;

        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;

        loginButton.disabled = true;
        loginButton.textContent = "Signing In...";

        try {
            const users = getUsers();

            // Find the registered account.
            const user = users.find(account =>
                account.email.toLowerCase() === email
            );

            if (!user) {
                showMessage("Incorrect email or password.");
                passwordInput.value = "";
                passwordInput.focus();
                return;
            }

            // Compare the entered password with the saved hash.
            const enteredPasswordHash = await hashPassword(password);

            if (enteredPasswordHash !== user.passwordHash) {
                showMessage("Incorrect email or password.");
                passwordInput.value = "";
                passwordInput.focus();
                return;
            }

            // Create a login session.
            const session = {
                userId: user.id,
                email: user.email,
                loggedInAt: new Date().toISOString()
            };

            // Remove any previous session.
            localStorage.removeItem(SESSION_KEY);
            sessionStorage.removeItem(SESSION_KEY);

            // Remember the user only when the checkbox is selected.
            if (rememberCheckbox.checked) {
                localStorage.setItem(
                    SESSION_KEY,
                    JSON.stringify(session)
                );
            } else {
                sessionStorage.setItem(
                    SESSION_KEY,
                    JSON.stringify(session)
                );
            }

            // Update the profile for the Settings page.
            const profile = {
                name: user.fullName,
                email: user.email,
                university: "",
                major: ""
            };

            localStorage.setItem(
                PROFILE_KEY,
                JSON.stringify(profile)
            );

            showMessage(
                "Login successful! Redirecting to your dashboard...",
                "success"
            );

            loginForm.reset();

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1000);

        } catch (error) {
            console.error("Login error:", error);

            showMessage(
                error.message || "Something went wrong. Please try again."
            );

        } finally {
            loginButton.disabled = false;
            loginButton.innerHTML = 'Sign In <span>→</span>';
        }
    });

    // ========================================
    // FORGOT PASSWORD
    // ========================================

    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener("click", event => {
            event.preventDefault();

            showMessage(
                "Password recovery is not available yet. Please contact support."
            );
        });
    }

    // ========================================
    // CLEAR ERRORS WHILE TYPING
    // ========================================

    emailInput.addEventListener("input", clearMessage);
    passwordInput.addEventListener("input", clearMessage);

    // ========================================
    // INITIAL MESSAGE STATE
    // ========================================

    loginMessage.style.display = "none";

});
