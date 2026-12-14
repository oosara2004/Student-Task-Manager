
document.addEventListener("DOMContentLoaded", function () {
    // ========================================
    // THEME
    // ========================================

    const themeOptions = document.querySelectorAll('input[name="theme"]');
    const savedTheme = localStorage.getItem("taskly-theme") || "light";

    function applyTheme(theme) {
        document.documentElement.classList.toggle("dark-mode", theme === "dark");
        document.body.classList.toggle("dark-mode", theme === "dark");

        const settingsPage = document.querySelector(".settings-page");

        if (settingsPage) {
            settingsPage.classList.toggle("dark-mode", theme === "dark");
        }
    }

    applyTheme(savedTheme);

    themeOptions.forEach(function (option) {
        option.checked = option.value === savedTheme;

        option.addEventListener("change", function () {
            if (!this.checked) return;

            const selectedTheme = this.value;

            localStorage.setItem("taskly-theme", selectedTheme);
            applyTheme(selectedTheme);
        });
    });

});
