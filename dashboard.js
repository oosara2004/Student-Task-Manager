// ========================================
// TASKLY - DASHBOARD
// Dynamic Dashboard Data & Notifications
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const STORAGE_KEY = "taskly-tasks";

    // Load tasks from localStorage.
    function loadTasks() {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (savedTasks) {
            try {
                return JSON.parse(savedTasks);
            } catch (error) {
                console.error("Could not load tasks:", error);
            }
        }

        const sampleItems = document.querySelectorAll(".tasks-card .task-item");

        const initialTasks = Array.from(sampleItems).map(item => {
            const title = item.querySelector(".task-details h3")?.textContent.trim() || "";
            const category = item.querySelector(".task-details p")?.textContent.trim() || "";
            const priority = item.querySelector(".priority")?.textContent.trim() || "Medium";
            const dateText = item.querySelector(".task-date")?.textContent.trim() || "";
            const parsedDate = new Date(dateText);

            const dueDate = !isNaN(parsedDate.getTime())
                ? [
                    parsedDate.getFullYear(),
                    String(parsedDate.getMonth() + 1).padStart(2, "0"),
                    String(parsedDate.getDate()).padStart(2, "0")
                ].join("-")
                : "";

            const isCompleted =
                item.classList.contains("completed-task") ||
                item.querySelector(".completed-task") !== null ||
                item.querySelector(".completed-check") !== null;

            return {
                id: Date.now() + Math.random(),
                title,
                category,
                priority,
                dueDate,
                status: isCompleted ? "Completed" : "Pending"
            };
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialTasks));

        return initialTasks;
    }

    let tasks = loadTasks();

    // Save tasks.
    function saveTasks() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    // Get today's date.
    function getToday() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    }

    // Convert YYYY-MM-DD into a local date.
    function parseTaskDate(dateString) {
        if (!dateString) return null;

        const [year, month, day] = dateString.split("-").map(Number);

        if (!year || !month || !day) return null;

        return new Date(year, month - 1, day);
    }

    // Format task dates.
    function formatDate(dateString) {
        const date = parseTaskDate(dateString);

        if (!date) return "No due date";

        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
    }

    // Calculate task statistics.
    function getTaskStatistics() {
        const total = tasks.length;

        const completed = tasks.filter(task =>
            task.status === "Completed"
        ).length;

        const inProgress = tasks.filter(task =>
            task.status === "In Progress"
        ).length;

        const today = getToday();

        const overdue = tasks.filter(task => {
            const dueDate = parseTaskDate(task.dueDate);

            return dueDate &&
                dueDate < today &&
                task.status !== "Completed";
        }).length;

        const upcoming = tasks.filter(task => {
            const dueDate = parseTaskDate(task.dueDate);

            if (!dueDate || task.status === "Completed") {
                return false;
            }

            const daysRemaining =
                (dueDate - today) / (1000 * 60 * 60 * 24);

            return daysRemaining >= 0 && daysRemaining <= 3;
        }).length;

        return {
            total,
            inProgress,
            completed,
            overdue,
            upcoming
        };
    }

    // Update statistics cards.
    function updateStatistics() {
        const stats = getTaskStatistics();
        const cards = document.querySelectorAll(".stats-grid .stat-card h2");

        const values = [
            stats.total,
            stats.inProgress,
            stats.completed,
            stats.overdue
        ];

        cards.forEach((card, index) => {
            card.textContent = String(values[index]).padStart(2, "0");
        });
    }

    // Sort tasks by priority and due date.
    function sortTasks(taskList) {
        const priorityOrder = {
            High: 1,
            Medium: 2,
            Low: 3
        };

        return [...taskList].sort((a, b) => {
            const priorityDifference =
                (priorityOrder[a.priority] || 4) -
                (priorityOrder[b.priority] || 4);

            if (priorityDifference !== 0) {
                return priorityDifference;
            }

            return (
                (parseTaskDate(a.dueDate) || new Date(8640000000000000)) -
                (parseTaskDate(b.dueDate) || new Date(8640000000000000))
            );
        });
    }

    // Display the latest four tasks.
    function renderTasks() {
        const tasksCard = document.querySelector(".tasks-card");

        if (!tasksCard) return;

        const oldItems = tasksCard.querySelectorAll(".task-item");
        oldItems.forEach(item => item.remove());

        tasksCard.querySelector(".dashboard-empty")?.remove();

        const displayedTasks = sortTasks(tasks).slice(0, 4);

        if (displayedTasks.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "dashboard-empty";
            emptyMessage.textContent = "No tasks yet. Add your first task!";
            tasksCard.appendChild(emptyMessage);
            return;
        }

        displayedTasks.forEach(task => {
            const isCompleted = task.status === "Completed";

            const item = document.createElement("div");
            item.className = "task-item";

            const checkbox = document.createElement("button");
            checkbox.type = "button";
            checkbox.className = isCompleted
                ? "task-checkbox completed-check"
                : "task-checkbox";

            checkbox.textContent = isCompleted ? "✓" : "";
            checkbox.setAttribute(
                "aria-label",
                isCompleted ? "Mark task as pending" : "Mark task as completed"
            );

            checkbox.dataset.id = task.id;

            const details = document.createElement("div");
            details.className = isCompleted
                ? "task-details completed-task"
                : "task-details";

            const taskTitle = document.createElement("h3");
            taskTitle.textContent = task.title;

            const taskCategory = document.createElement("p");
            taskCategory.textContent = task.category;

            details.append(taskTitle, taskCategory);

            const meta = document.createElement("div");
            meta.className = "task-meta";

            const priority = document.createElement("span");
            priority.className =
                `priority ${(task.priority || "medium").toLowerCase()}`;
            priority.textContent = task.priority || "Medium";

            const date = document.createElement("span");
            date.className = "task-date";
            date.textContent = formatDate(task.dueDate);

            meta.append(priority, date);
            item.append(checkbox, details, meta);

            tasksCard.appendChild(item);
        });

        // Dashboard task styles.
        if (!document.getElementById("dashboard-dynamic-style")) {
            const style = document.createElement("style");
            style.id = "dashboard-dynamic-style";

            style.textContent = `
                .dashboard-empty {
                    padding: 25px 0;
                    color: var(--text-light);
                    font-size: 12px;
                    text-align: center;
                }

                .task-checkbox {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    background: transparent;
                    font-family: inherit;
                }

                .task-checkbox:focus-visible {
                    outline: 2px solid var(--primary);
                    outline-offset: 3px;
                }
            `;

            document.head.appendChild(style);
        }
    }

    // Update Smart Priority.
    function updateSmartPriority() {
        const stats = getTaskStatistics();

        const messageTitle = document.querySelector(".priority-message h3");
        const messageText = document.querySelector(".priority-message p");
        const summaryValues = document.querySelectorAll(".priority-summary strong");

        if (messageTitle && messageText) {
            if (stats.overdue > 0) {
                messageTitle.textContent = "You have overdue tasks!";
                messageText.textContent =
                    `You have ${stats.overdue} overdue task${stats.overdue === 1 ? "" : "s"}. Consider completing them soon.`;
            } else if (stats.upcoming > 0) {
                messageTitle.textContent = "Needs your attention!";
                messageText.textContent =
                    `You have ${stats.upcoming} task${stats.upcoming === 1 ? "" : "s"} with approaching deadlines.`;
            } else {
                messageTitle.textContent = "You're all caught up!";
                messageText.textContent =
                    "You have no overdue or approaching deadlines. Keep it up!";
            }
        }

        if (summaryValues.length >= 2) {
            summaryValues[0].textContent =
                `${String(stats.upcoming).padStart(2, "0")} Tasks`;

            summaryValues[1].textContent =
                `${String(stats.overdue).padStart(2, "0")} Tasks`;
        }
    }

    // Update progress circle.
    function updateProgress() {
        const stats = getTaskStatistics();

        const percentage = stats.total === 0
            ? 0
            : Math.round((stats.completed / stats.total) * 100);

        const progressText = document.querySelector(".progress-inner strong");
        const progressCircle = document.querySelector(".progress-circle");
        const description = document.querySelector(".progress-description");

        if (progressText) {
            progressText.textContent = `${percentage}%`;
        }

        if (progressCircle) {
            progressCircle.style.background = `
                conic-gradient(
                    var(--primary) 0% ${percentage}%,
                    var(--border) ${percentage}% 100%
                )
            `;
        }

        if (description) {
            if (stats.total === 0) {
                description.textContent = "Add tasks to start tracking your progress.";
            } else if (percentage === 100) {
                description.textContent = "Amazing work! You completed all your tasks.";
            } else {
                description.textContent =
                    `${stats.completed} out of ${stats.total} tasks completed. Keep going!`;
            }
        }
    }

    // Update header date.
    function updateHeaderDate() {
        const dateElement = document.querySelector(".header-date");

        if (dateElement) {
            dateElement.innerHTML = `
                <span>▦</span>
                ${new Date().toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric"
                })}
            `;
        }
    }

    // ========================================
    // NOTIFICATIONS - CONNECTED TO SETTINGS
    // ========================================

    function loadNotificationPreferences() {
        const defaults = {
            taskReminders: true,
            deadlineAlerts: true,
            completionUpdates: false
        };

        try {
            const saved = JSON.parse(
                localStorage.getItem("taskly-notifications") || "null"
            );

            return { ...defaults, ...(saved || {}) };
        } catch (error) {
            console.error("Could not load notification preferences:", error);
            return defaults;
        }
    }

    function getNotificationTasks() {
        const preferences = loadNotificationPreferences();
        const today = getToday();

        const notifications = [];

        // Show only the three nearest upcoming, unfinished tasks.
        if (preferences.taskReminders) {
            const nearestTasks = tasks
                .filter(task => {
                    const dueDate = parseTaskDate(task.dueDate);
                    return dueDate &&
                        dueDate >= today &&
                        task.status !== "Completed";
                })
                .sort((a, b) =>
                    parseTaskDate(a.dueDate) - parseTaskDate(b.dueDate)
                )
                .slice(0, 3);

            nearestTasks.forEach(task => {
                notifications.push({
                    type: "reminder",
                    task,
                    sortTime: parseTaskDate(task.dueDate)?.getTime() || 0
                });
            });
        }

        // Deadline alerts: overdue tasks and tasks due within the next 3 days.
        if (preferences.deadlineAlerts) {
            const deadlineTasks = tasks.filter(task => {
                const dueDate = parseTaskDate(task.dueDate);

                if (!dueDate || task.status === "Completed") return false;

                const daysRemaining =
                    (dueDate - today) / (1000 * 60 * 60 * 24);

                return daysRemaining < 0 ||
                    (daysRemaining >= 0 && daysRemaining <= 3);
            });

            deadlineTasks.forEach(task => {
                // Avoid showing the same task twice in the notification panel.
                if (notifications.some(item =>
                    String(item.task.id) === String(task.id)
                )) return;

                const dueDate = parseTaskDate(task.dueDate);
                notifications.push({
                    type: dueDate < today ? "overdue" : "deadline",
                    task,
                    sortTime: dueDate?.getTime() || 0
                });
            });
        }

        // Show only the most recently completed task.
        if (preferences.completionUpdates) {
            const latestCompleted = tasks
                .filter(task =>
                    task.status === "Completed" && task.completedAt
                )
                .sort((a, b) =>
                    new Date(b.completedAt) - new Date(a.completedAt)
                )[0];

            if (latestCompleted) {
                notifications.push({
                    type: "completed",
                    task: latestCompleted,
                    sortTime: new Date(latestCompleted.completedAt).getTime()
                });
            }
        }

        return notifications;
    }

    function renderNotifications() {
        const notificationButton = document.querySelector(".icon-button");
        if (!notificationButton) return;

        let panel = document.querySelector(".notification-panel");

        if (!panel) {
            panel = document.createElement("div");
            panel.className = "notification-panel";

            const headerActions = notificationButton.parentElement;
            if (headerActions) {
                headerActions.style.position = "relative";
                headerActions.appendChild(panel);
            }

            notificationButton.setAttribute("aria-expanded", "false");
            notificationButton.setAttribute("aria-label", "Notifications");

            notificationButton.addEventListener("click", event => {
                event.stopPropagation();
                const isOpen = panel.classList.toggle("show");
                notificationButton.setAttribute("aria-expanded", String(isOpen));
                renderNotifications();
            });

            document.addEventListener("click", event => {
                if (
                    !panel.contains(event.target) &&
                    !notificationButton.contains(event.target)
                ) {
                    panel.classList.remove("show");
                    notificationButton.setAttribute("aria-expanded", "false");
                }
            });

            if (!document.getElementById("notification-style")) {
                const style = document.createElement("style");
                style.id = "notification-style";
                style.textContent = `
                    .notification-panel {
                        display: none;
                        position: absolute;
                        top: 55px;
                        right: 0;
                        width: 340px;
                        max-width: calc(100vw - 30px);
                        max-height: 420px;
                        overflow-y: auto;
                        background: var(--white);
                        border: 1px solid var(--border);
                        border-radius: 14px;
                        padding: 18px;
                        box-shadow: 0 10px 30px rgba(37,42,58,.12);
                        z-index: 1000;
                    }
                    .notification-panel.show { display: block; }
                    .notification-heading {
                        font-size: 14px;
                        font-weight: 700;
                        margin-bottom: 14px;
                        color: var(--text-dark);
                    }
                    .notification-group-title {
                        font-size: 10px;
                        font-weight: 700;
                        color: var(--text-light);
                        text-transform: uppercase;
                        letter-spacing: .5px;
                        margin: 14px 0 5px;
                    }
                    .notification-item {
                        display: flex;
                        gap: 11px;
                        padding: 12px 0;
                        border-bottom: 1px solid var(--border);
                    }
                    .notification-item:last-child { border-bottom: none; }
                    .notification-icon {
                        width: 30px;
                        height: 30px;
                        border-radius: 9px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        flex-shrink: 0;
                        background: var(--orange-light);
                        color: var(--orange);
                        font-size: 14px;
                    }
                    .notification-icon.overdue {
                        background: var(--red-light);
                        color: var(--red);
                    }
                    .notification-icon.completed {
                        background: var(--green-light);
                        color: var(--green);
                    }
                    .notification-info { min-width: 0; }
                    .notification-info h4 {
                        font-size: 11px;
                        color: var(--text-dark);
                        margin-bottom: 5px;
                        overflow-wrap: anywhere;
                    }
                    .notification-info p {
                        font-size: 10px;
                        color: var(--text-light);
                    }
                    .notification-empty {
                        text-align: center;
                        padding: 20px 5px;
                        color: var(--text-medium);
                        font-size: 12px;
                    }
                `;
                document.head.appendChild(style);
            }
        }

        const notifications = getNotificationTasks();
        const dot = notificationButton.querySelector(".notification-dot");

        if (dot) {
            dot.style.display = notifications.length ? "block" : "none";
        }

        panel.innerHTML = "";
        const heading = document.createElement("h3");
        heading.className = "notification-heading";
        heading.textContent = `Notifications (${notifications.length})`;
        panel.appendChild(heading);

        if (!notifications.length) {
            const empty = document.createElement("p");
            empty.className = "notification-empty";
            empty.textContent = "No notifications. You’re all caught up!";
            panel.appendChild(empty);
            return;
        }

        const groups = [
            { type: "reminder", title: "Upcoming Tasks" },
            { type: "overdue", title: "Overdue Tasks" },
            { type: "deadline", title: "Approaching Deadlines" },
            { type: "completed", title: "Task Completed" }
        ];

        groups.forEach(group => {
            const groupItems = notifications.filter(item => item.type === group.type);
            if (!groupItems.length) return;

            const groupTitle = document.createElement("p");
            groupTitle.className = "notification-group-title";
            groupTitle.textContent = group.title;
            panel.appendChild(groupTitle);

            groupItems.forEach(notification => {
                const { task, type } = notification;
                const item = document.createElement("div");
                item.className = "notification-item";

                const icon = document.createElement("span");
                icon.className = `notification-icon ${type}`;
                icon.textContent =
                    type === "completed" ? "✓" :
                    type === "overdue" ? "!" : "◷";

                const info = document.createElement("div");
                info.className = "notification-info";

                const title = document.createElement("h4");
                title.textContent = task.title || "Untitled task";

                const message = document.createElement("p");
                if (type === "completed") {
                    message.textContent = "You completed this task recently.";
                } else if (type === "overdue") {
                    message.textContent = `Overdue · Due ${formatDate(task.dueDate)}`;
                } else {
                    message.textContent = `Due ${formatDate(task.dueDate)}`;
                }

                info.append(title, message);
                item.append(icon, info);
                panel.appendChild(item);
            });
        });
    }

    // ========================================
    // DASHBOARD EVENTS
    // ========================================

    // Mark a task as completed or pending.
    document.querySelector(".tasks-card")?.addEventListener("click", event => {
        const checkbox = event.target.closest(".task-checkbox");

        if (!checkbox) return;

        const task = tasks.find(item =>
            String(item.id) === checkbox.dataset.id
        );

        if (!task) return;

        if (task.status === "Completed") {
            task.status = task.previousStatus || "Pending";
            delete task.completedAt;
        } else {
            task.previousStatus = task.status || "Pending";
            task.status = "Completed";
            task.completedAt = new Date().toISOString();
        }

        saveTasks();
        updateDashboard();
    });

    // Refresh if tasks change in another browser tab.
    window.addEventListener("storage", event => {
        if (event.key === STORAGE_KEY) {
            tasks = loadTasks();
            updateDashboard();
        }
    });

    // Refresh when returning to the dashboard.
    window.addEventListener("focus", () => {
        tasks = loadTasks();
        updateDashboard();
    });

    // Refresh all dashboard sections.
    function updateDashboard() {
        updateStatistics();
        renderTasks();
        updateSmartPriority();
        updateProgress();
        updateHeaderDate();
        renderNotifications();
    }

    // Initial dashboard update.
    updateDashboard();

});