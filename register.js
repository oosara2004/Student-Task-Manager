
// ========================================
// TASKLY - REGISTER
// Account Creation & Validation
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // STORAGE KEYS
    // ========================================

    const USERS_KEY = "taskly-users";
    const PROFILE_KEY = "taskly-profile";

    // ========================================
    // ELEMENTS
    // ========================================

    const registerForm = document.getElementById("registerForm");

    const fullNameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirmPassword");
    const termsCheckbox = document.getElementById("termsCheckbox");

    const registerButton = document.getElementById("registerButton");
    const registerMessage = document.getElementById("registerMessage");

    if (!registerForm) return;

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

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    // ========================================
    // PASSWORD HASHING
    // ========================================

    async function hashPassword(password) {
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error(
                "Secure password hashing is unavailable. Please open Taskly using Live Server or localhost."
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
        registerMessage.textContent = message;
        registerMessage.className = `auth-message ${type}`;
        registerMessage.style.display = "block";
    }

    function clearMessage() {
        registerMessage.textContent = "";
        registerMessage.className = "auth-message";
        registerMessage.style.display = "none";
    }

    // ========================================
    // INPUT VALIDATION
    // ========================================

    function validateForm() {
        const fullName = fullNameInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        if (!fullName || !email || !password || !confirmPassword) {
            showMessage("Please fill in all fields.");
            return false;
        }

        if (!emailInput.checkValidity()) {
            showMessage("Please enter a valid email address.");
            emailInput.focus();
            return false;
        }

        if (password.length < 8) {
            showMessage("Password must be at least 8 characters long.");
            passwordInput.focus();
            return false;
        }

        if (password !== confirmPassword) {
            showMessage("Passwords do not match.");
            confirmPasswordInput.focus();
            return false;
        }

        if (!termsCheckbox.checked) {
            showMessage("Please agree to the Terms of Service and Privacy Policy.");
            termsCheckbox.focus();
            return false;
        }

        return true;
    }

    // ========================================
    // REGISTER ACCOUNT
    // ========================================

    registerForm.addEventListener("submit", async event => {
        event.preventDefault();

        clearMessage();

        if (!validateForm()) return;

        const fullName = fullNameInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;

        const users = getUsers();

        // Check whether the email is already registered.
        const existingUser = users.find(user =>
            user.email.toLowerCase() === email
        );

        if (existingUser) {
            showMessage("An account with this email already exists.");
            emailInput.focus();
            return;
        }

        registerButton.disabled = true;
        registerButton.textContent = "Creating Account...";

        try {
            const passwordHash = await hashPassword(password);

            const newUser = {
                id: Date.now(),
                fullName,
                email,
                passwordHash,
                createdAt: new Date().toISOString()
            };

            // Save the new account.
            users.push(newUser);
            saveUsers(users);

            // Save profile information for the Settings page.
            const profile = {
                name: fullName,
                email: email,
                university: "",
                major: ""
            };

            localStorage.setItem(
                PROFILE_KEY,
                JSON.stringify(profile)
            );

            // Start a session after successful registration.
            const session = {
                userId: newUser.id,
                email: newUser.email,
                loggedInAt: new Date().toISOString()
            };

            sessionStorage.setItem(
                "taskly-session",
                JSON.stringify(session)
            );

            showMessage(
                "Your account has been created successfully! Redirecting...",
                "success"
            );

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1000);

        } catch (error) {
            console.error("Registration error:", error);

            showMessage(
                error.message || "Something went wrong. Please try again."
            );

            registerButton.disabled = false;
            registerButton.innerHTML = 'Create Account <span>→</span>';
        }
    });

    // ========================================
    // CLEAR ERRORS WHILE TYPING
    // ========================================

    [
        fullNameInput,
        emailInput,
        passwordInput,
        confirmPasswordInput
    ].forEach(input => {
        input.addEventListener("input", clearMessage);
    });

    termsCheckbox.addEventListener("change", clearMessage);

    // ========================================
    // INITIAL MESSAGE STATE
    // ========================================

    registerMessage.style.display = "none";

});
