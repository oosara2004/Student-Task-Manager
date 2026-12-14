document.addEventListener("DOMContentLoaded", function () {

    // ========================================
    // STORAGE KEYS
    // ========================================

    const PROFILE_KEY = "taskly-profile";
    const NOTIFICATIONS_KEY = "taskly-notifications";
    const THEME_KEY = "taskly-theme";


    // ========================================
    // ELEMENTS
    // ========================================

    const fullNameInput = document.getElementById("full-name");
    const emailInput = document.getElementById("email");
    const universityInput = document.getElementById("university");
    const majorInput = document.getElementById("major");

    const themeOptions = document.querySelectorAll('input[name="theme"]');

    const notificationInputs = document.querySelectorAll(
        ".setting-option input[type='checkbox']"
    );

    const saveButtons = document.querySelectorAll(
        ".settings-card-footer .save-button"
    );

    const currentPasswordInput = document.getElementById("current-password");
    const newPasswordInput = document.getElementById("new-password");
    const confirmPasswordInput = document.getElementById("confirm-password");


    // ========================================
    // STORAGE HELPERS
    // ========================================

    function getStoredData(key, fallback = {}) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : fallback;
        } catch (error) {
            console.error("Could not read saved settings:", error);
            return fallback;
        }
    }

    function saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }


    // ========================================
    // STATUS MESSAGES
    // ========================================

    function showMessage(button, message, isError = false) {

        const footer = button.closest(".settings-card-footer");

        if (!footer) return;

        let messageElement = footer.querySelector(".settings-feedback");

        if (!messageElement) {
            messageElement = document.createElement("span");
            messageElement.className = "settings-feedback";

            messageElement.style.fontSize = "11px";
            messageElement.style.marginRight = "auto";
            messageElement.style.alignSelf = "center";

            footer.insertBefore(messageElement, button);
        }

        messageElement.textContent = message;

        messageElement.style.color = isError
            ? "#E66B72"
            : "#2EAD8A";
    }


    // ========================================
    // PROFILE INFORMATION
    // ========================================

    function loadProfile() {

        const profile = getStoredData(PROFILE_KEY, null);

        if (!profile) return;

        if (fullNameInput) {
            fullNameInput.value = profile.name || "";
        }

        if (emailInput) {
            emailInput.value = profile.email || "";
        }

        if (universityInput) {
            universityInput.value = profile.university || "";
        }

        if (majorInput) {
            majorInput.value = profile.major || "";
        }

        updateProfileDisplay(profile);
    }


    function updateProfileDisplay(profile) {

        const name = profile.name || "Student Name";
        const initial = name.trim().charAt(0).toUpperCase() || "S";

        const sidebarName = document.querySelector(
            ".settings-sidebar-profile strong"
        );

        const profileHeading = document.querySelector(
            ".profile-edit-section h3"
        );

        const sidebarAvatar = document.querySelector(
            ".settings-avatar"
        );

        const largeAvatar = document.querySelector(
            ".large-avatar"
        );

        if (sidebarName) {
            sidebarName.textContent = name;
        }

        if (profileHeading) {
            profileHeading.textContent = name;
        }

        if (sidebarAvatar) {
            sidebarAvatar.textContent = initial;
        }

        if (largeAvatar) {
            largeAvatar.textContent = initial;
        }
    }


    function saveProfile() {

        const name = fullNameInput.value.trim();
        const email = emailInput.value.trim();
        const university = universityInput.value.trim();
        const major = majorInput.value.trim();

        if (!name || !email) {
            showMessage(
                saveButtons[0],
                "Please enter your name and email.",
                true
            );
            return;
        }

        if (!emailInput.checkValidity()) {
            showMessage(
                saveButtons[0],
                "Please enter a valid email address.",
                true
            );
            return;
        }

        const profile = {
            name,
            email,
            university,
            major
        };

        saveData(PROFILE_KEY, profile);

        updateProfileDisplay(profile);

        showMessage(
            saveButtons[0],
            "Profile saved successfully!"
        );
    }


    // ========================================
    // NOTIFICATION SETTINGS
    // ========================================

    function loadNotifications() {

        const notifications = getStoredData(
            NOTIFICATIONS_KEY,
            {
                taskReminders: true,
                deadlineAlerts: true,
                completionUpdates: false
            }
        );

        const keys = [
            "taskReminders",
            "deadlineAlerts",
            "completionUpdates"
        ];

        notificationInputs.forEach((input, index) => {

            const key = keys[index];

            if (key && typeof notifications[key] === "boolean") {
                input.checked = notifications[key];
            }

            input.addEventListener("change", saveNotifications);
        });
    }


    function saveNotifications() {

        const notifications = {
            taskReminders: notificationInputs[0]?.checked ?? false,
            deadlineAlerts: notificationInputs[1]?.checked ?? false,
            completionUpdates: notificationInputs[2]?.checked ?? false
        };

        saveData(NOTIFICATIONS_KEY, notifications);

        showNotificationMessage("Notification preferences saved.");
    }


    function showNotificationMessage(message) {

        const notificationCard = notificationInputs[0]?.closest(".settings-card");

        if (!notificationCard) return;

        let feedback = notificationCard.querySelector(".settings-feedback");

        if (!feedback) {
            feedback = document.createElement("p");
            feedback.className = "settings-feedback";

            feedback.style.fontSize = "11px";
            feedback.style.color = "#2EAD8A";
            feedback.style.marginTop = "15px";

            notificationCard.appendChild(feedback);
        }

        feedback.textContent = message;
    }


    // ========================================
    // APPEARANCE / THEME
    // ========================================

    function applyTheme(theme) {

        const isDark = theme === "dark";

        document.documentElement.classList.toggle("dark-mode", isDark);
        document.body.classList.toggle("dark-mode", isDark);

        const settingsPage = document.querySelector(".settings-page");

        if (settingsPage) {
            settingsPage.classList.toggle("dark-mode", isDark);
        }

        localStorage.setItem(THEME_KEY, theme);
    }


    function loadTheme() {

        const savedTheme = localStorage.getItem(THEME_KEY) || "light";

        themeOptions.forEach(option => {

            option.checked = option.value === savedTheme;

            option.addEventListener("change", function () {

                if (!this.checked) return;

                applyTheme(this.value);
            });
        });

        applyTheme(savedTheme);
    }


    // ========================================
    // SECURITY / PASSWORD VALIDATION
    // ========================================

    function setupPasswordValidation() {

        const updatePasswordButton = saveButtons[1];

        if (!updatePasswordButton) return;

        updatePasswordButton.addEventListener("click", function () {

            const currentPassword = currentPasswordInput.value;
            const newPassword = newPasswordInput.value;
            const confirmPassword = confirmPasswordInput.value;

            if (!currentPassword || !newPassword || !confirmPassword) {

                showMessage(
                    this,
                    "Please fill in all password fields.",
                    true
                );

                return;
            }

            if (newPassword.length < 8) {

                showMessage(
                    this,
                    "New password must be at least 8 characters.",
                    true
                );

                return;
            }

            if (newPassword === currentPassword) {

                showMessage(
                    this,
                    "New password must be different from the current password.",
                    true
                );

                return;
            }

            if (newPassword !== confirmPassword) {

                showMessage(
                    this,
                    "New passwords do not match.",
                    true
                );

                return;
            }

            // Password cannot be securely changed without backend authentication.

            showMessage(
                this,
                "Password validation passed. Connect a backend to update it.",
                true
            );

            currentPasswordInput.value = "";
            newPasswordInput.value = "";
            confirmPasswordInput.value = "";
        });
    }


    // ========================================
    // LOG OUT
    // ========================================

    function setupLogout() {

        const logoutButton = document.querySelector(".logout-button");

        if (!logoutButton) return;

        logoutButton.addEventListener("click", function (event) {

            const confirmed = confirm("Are you sure you want to log out?");

            if (!confirmed) {
                event.preventDefault();
            }

        });
    }


    // ========================================
    // EVENT LISTENERS
    // ========================================

    if (saveButtons[0]) {
        saveButtons[0].addEventListener("click", saveProfile);
    }


    // ========================================
    // INITIALIZE SETTINGS
    // ========================================

    loadProfile();
    loadNotifications();
    loadTheme();

    setupPasswordValidation();


});