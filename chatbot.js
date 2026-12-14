
// ========================================
// TASKLY - CHATBOT
// Simple Task Assistant
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const chatForm = document.getElementById("chatForm");
    const chatInput = document.getElementById("chatInput");
    const chatMessages = document.getElementById("chatMessages");

    if (!chatForm || !chatInput || !chatMessages) return;

    const STORAGE_KEY = "taskly-tasks";

    // Get tasks from localStorage.
    function getTasks() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (error) {
            console.error("Could not load tasks:", error);
            return [];
        }
    }

    // Get today's date.
    function getToday() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    }

    // Convert task date into a local date.
    function parseDate(dateString) {
        if (!dateString) return null;

        const [year, month, day] = dateString.split("-").map(Number);

        if (!year || !month || !day) return null;

        return new Date(year, month - 1, day);
    }

    // Find overdue tasks.
    function getOverdueTasks(tasks) {
        const today = getToday();

        return tasks.filter(task => {
            const dueDate = parseDate(task.dueDate);

            return dueDate &&
                dueDate < today &&
                task.status !== "Completed";
        });
    }

    // Find upcoming tasks within three days.
    function getUpcomingTasks(tasks) {
        const today = getToday();

        return tasks.filter(task => {
            const dueDate = parseDate(task.dueDate);

            if (!dueDate || task.status === "Completed") {
                return false;
            }

            const daysRemaining =
                (dueDate - today) / (1000 * 60 * 60 * 24);

            return daysRemaining >= 0 && daysRemaining <= 3;
        });
    }

    // Format task lists.
    function formatTaskList(taskList) {
        if (taskList.length === 0) {
            return "You don't have any tasks in this category.";
        }

        return taskList
            .map(task => `• ${task.title}`)
            .join("<br>");
    }

    // Generate chatbot responses.
    function getResponse(message) {
        const text = message.toLowerCase().trim();
        const tasks = getTasks();

        const completed = tasks.filter(task =>
            task.status === "Completed"
        );

        const pending = tasks.filter(task =>
            task.status === "Pending"
        );

        const inProgress = tasks.filter(task =>
            task.status === "In Progress"
        );

        const overdue = getOverdueTasks(tasks);
        const upcoming = getUpcomingTasks(tasks);

        const percentage = tasks.length === 0
            ? 0
            : Math.round((completed.length / tasks.length) * 100);

        // Greetings.
        if (
            /\b(hi|hello|hey|good morning|good afternoon)\b/.test(text) ||
            text.includes("مرحبا") ||
            text.includes("هلا")
        ) {
            return "Hello! 👋 How can I help you organize your tasks today?";
        }

        // Help.
        if (
            text.includes("help") ||
            text.includes("what can you do") ||
            text.includes("مساعدة")
        ) {
            return `
                I can help you with:<br>
                • Checking your total tasks.<br>
                • Finding overdue tasks.<br>
                • Checking upcoming deadlines.<br>
                • Viewing your progress.<br>
                • Suggesting what to work on next.
            `;
        }

        // Total tasks.
        if (
            text.includes("how many") ||
            text.includes("total") ||
            text.includes("عدد المهام")
        ) {
            return `You currently have ${tasks.length} tasks in total.`;
        }

        // Completed tasks.
        if (
            text.includes("completed") ||
            text.includes("finished") ||
            text.includes("منجزة")
        ) {
            return `You have completed ${completed.length} tasks.<br>
                    ${formatTaskList(completed)}`;
        }

        // In progress tasks.
        if (
            text.includes("in progress") ||
            text.includes("working on") ||
            text.includes("قيد التنفيذ")
        ) {
            return `You have ${inProgress.length} tasks in progress.<br>
                    ${formatTaskList(inProgress)}`;
        }

        // Pending tasks.
        if (
            text.includes("pending") ||
            text.includes("not started") ||
            text.includes("معلقة")
        ) {
            return `You have ${pending.length} pending tasks.<br>
                    ${formatTaskList(pending)}`;
        }

        // Overdue tasks.
        if (
            text.includes("overdue") ||
            text.includes("late") ||
            text.includes("متأخرة")
        ) {
            return `You have ${overdue.length} overdue tasks.<br>
                    ${formatTaskList(overdue)}`;
        }

        // Upcoming deadlines.
        if (
            text.includes("upcoming") ||
            text.includes("deadline") ||
            text.includes("due soon") ||
            text.includes("موعد")
        ) {
            return `You have ${upcoming.length} tasks due within the next 3 days.<br>
                    ${formatTaskList(upcoming)}`;
        }

        // Progress.
        if (
            text.includes("progress") ||
            text.includes("percentage") ||
            text.includes("إنجاز")
        ) {
            return `Your completion rate is ${percentage}%.<br>
                    You completed ${completed.length} out of ${tasks.length} tasks.`;
        }

        // Recommendation.
        if (
            text.includes("what should") ||
            text.includes("recommend") ||
            text.includes("next task") ||
            text.includes("أبدأ")
        ) {
            if (overdue.length > 0) {
                return `I recommend starting with this overdue task:<br>
                        <strong>${overdue[0].title}</strong>`;
            }

            if (upcoming.length > 0) {
                return `You should focus on this upcoming task:<br>
                        <strong>${upcoming[0].title}</strong>`;
            }

            const highPriority = tasks.find(task =>
                task.priority === "High" &&
                task.status !== "Completed"
            );

            if (highPriority) {
                return `I recommend working on your high-priority task:<br>
                        <strong>${highPriority.title}</strong>`;
            }

            return "Great job! You have no urgent tasks right now. Keep up the good work!";
        }

        // Goodbye.
        if (
            /\b(bye|goodbye|thanks|thank you)\b/.test(text) ||
            text.includes("شكرا") ||
            text.includes("مع السلامة")
        ) {
            return "You're welcome! Good luck with your studies. 💜";
        }

        // Default response.
        return `
            I'm still learning! Try asking me about your total tasks,
            overdue tasks, upcoming deadlines, or progress.
        `;
    }

    // Display a message in the chat.
    function addMessage(message, sender) {
        const messageElement = document.createElement("div");

        messageElement.className =
            sender === "user" ? "user-message" : "bot-message";

        if (sender === "user") {
            messageElement.textContent = message;
        } else {
            messageElement.innerHTML = message;
        }

        chatMessages.appendChild(messageElement);

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Handle message submission.
    chatForm.addEventListener("submit", event => {
        event.preventDefault();

        const message = chatInput.value.trim();

        if (!message) return;

        addMessage(message, "user");

        chatInput.value = "";

        const response = getResponse(message);

        setTimeout(() => {
            addMessage(response, "bot");
        }, 400);
    });

});
