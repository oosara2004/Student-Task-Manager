
// ========================================
// TASKLY - INTERACTIVE CALENDAR
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const STORAGE_KEY = "taskly-tasks";

    let tasks = loadTasks();

    const calendarGrid = document.querySelector(".calendar-grid");
    const monthTitle = document.querySelector(".calendar-toolbar h2");
    const navigationButtons = document.querySelectorAll(
        ".calendar-navigation button"
    );

    let currentDate = new Date(2026, 11, 1);
    let selectedDate = null;

    // ========================================
    // LOAD AND SAVE TASKS
    // ========================================

    function loadTasks() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveTasks() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    function refreshTasks() {
        tasks = loadTasks();
    }

    // ========================================
    // DATE HELPERS
    // ========================================

    function dateToString(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function parseDate(value) {
        if (!value) return null;

        const [year, month, day] = value.split("-").map(Number);

        return new Date(year, month - 1, day);
    }

    function formatDate(value) {
        const date = parseDate(value);

        if (!date) return "No date";

        return date.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric"
        });
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }

    // ========================================
    // DYNAMIC STYLES
    // ========================================

    function addStyles() {

        const style = document.createElement("style");

        style.textContent = `

            .calendar-page-header .add-task-button {
                display: none !important;
            }

            .calendar-day {
                cursor: pointer;
            }

            .calendar-day:hover {
                background: var(--primary-light);
            }

            .calendar-event {
                cursor: pointer;
                transition: transform 0.2s ease;
            }

            .calendar-event:hover {
                transform: translateX(2px);
                filter: brightness(0.97);
            }

            .calendar-modal-overlay {
                position: fixed;
                inset: 0;
                z-index: 10000;
                background: rgba(25, 26, 42, 0.55);
                backdrop-filter: blur(4px);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }

            .calendar-modal {
                background: var(--white);
                color: var(--text-dark);
                width: 100%;
                max-width: 620px;
                max-height: 90vh;
                overflow-y: auto;
                padding: 28px;
                border-radius: 18px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.2);
                animation: calendarModalAppear 0.2s ease;
            }

            @keyframes calendarModalAppear {
                from {
                    opacity: 0;
                    transform: translateY(12px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            .calendar-modal-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                gap: 15px;
                margin-bottom: 25px;
            }

            .calendar-modal-header h2 {
                font-size: 21px;
                margin-bottom: 7px;
            }

            .calendar-modal-header p {
                color: var(--text-light);
                font-size: 11px;
            }

            .calendar-modal-close {
                width: 35px;
                height: 35px;
                border-radius: 9px;
                background: var(--background);
                color: var(--text-medium);
                font-size: 22px;
                flex-shrink: 0;
            }

            .calendar-modal-section {
                margin-bottom: 22px;
            }

            .calendar-modal-section h3 {
                font-size: 13px;
                margin-bottom: 13px;
            }

            .calendar-task-item {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 14px;
                border: 1px solid var(--border);
                border-radius: 10px;
                margin-bottom: 10px;
                cursor: pointer;
                transition: 0.2s ease;
            }

            .calendar-task-item:hover {
                border-color: var(--primary);
                background: var(--background);
            }

            .calendar-task-info {
                flex: 1;
                min-width: 0;
            }

            .calendar-task-info strong {
                display: block;
                font-size: 12px;
                margin-bottom: 5px;
                overflow-wrap: anywhere;
            }

            .calendar-task-info p {
                color: var(--text-light);
                font-size: 10px;
            }

            .calendar-task-badge {
                font-size: 9px;
                padding: 5px 8px;
                border-radius: 6px;
                white-space: nowrap;
            }

            .calendar-empty {
                text-align: center;
                padding: 25px 10px;
                color: var(--text-light);
                font-size: 12px;
                background: var(--background);
                border-radius: 10px;
            }

            .calendar-add-button {
                width: 100%;
                padding: 13px;
                background: var(--primary);
                color: white;
                border-radius: 10px;
                font-size: 12px;
                font-weight: 600;
                margin-top: 12px;
            }

            .calendar-add-button:hover {
                opacity: 0.9;
            }

            .calendar-form-field {
                display: flex;
                flex-direction: column;
                gap: 8px;
                margin-bottom: 17px;
            }

            .calendar-form-field label {
                font-size: 12px;
                font-weight: 600;
            }

            .calendar-form-field input,
            .calendar-form-field select {
                width: 100%;
                padding: 12px;
                border: 1px solid var(--border);
                border-radius: 9px;
                background: var(--background);
                color: var(--text-dark);
                font-family: inherit;
                font-size: 12px;
                outline: none;
            }

            .calendar-form-field input:focus,
            .calendar-form-field select:focus {
                border-color: var(--primary);
            }

            .calendar-form-actions {
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                margin-top: 22px;
            }

            .calendar-form-actions button {
                padding: 11px 18px;
                border-radius: 9px;
                font-size: 11px;
                font-weight: 600;
            }

            .calendar-cancel {
                background: var(--background);
                color: var(--text-medium);
            }

            .calendar-save {
                background: var(--primary);
                color: white;
            }

            .calendar-notes {
                width: 100%;
                min-height: 130px;
                resize: vertical;
                border: 1px solid var(--border);
                border-radius: 10px;
                padding: 13px;
                background: var(--background);
                color: var(--text-dark);
                font-family: inherit;
                font-size: 12px;
                line-height: 1.7;
                outline: none;
            }

            .calendar-checklist-row {
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 10px;
                border: 1px solid var(--border);
                border-radius: 9px;
                margin-bottom: 8px;
            }

            .calendar-checklist-row input {
                accent-color: var(--primary);
            }

            .calendar-checklist-row span {
                flex: 1;
                font-size: 11px;
                overflow-wrap: anywhere;
            }

            .calendar-checklist-row.done span {
                text-decoration: line-through;
                color: var(--text-light);
            }

            .calendar-checklist-add {
                display: flex;
                gap: 8px;
                margin-top: 10px;
            }

            .calendar-checklist-add input {
                flex: 1;
                min-width: 0;
                padding: 10px;
                border: 1px solid var(--border);
                border-radius: 8px;
                background: var(--background);
                color: var(--text-dark);
                font-size: 11px;
            }

            .calendar-checklist-add button {
                padding: 0 14px;
                background: var(--primary);
                color: white;
                border-radius: 8px;
                font-size: 11px;
            }

            .calendar-save-message {
                font-size: 10px;
                color: var(--green);
                margin-top: 12px;
            }

            .calendar-day.selected-day {
                outline: 2px solid var(--primary);
                outline-offset: -2px;
            }

            .deadline-item {
                cursor: pointer;
            }

            @media (max-width: 600px) {
                .calendar-modal {
                    padding: 20px;
                }

                .calendar-task-item {
                    align-items: flex-start;
                }
            }

        `;

        document.head.appendChild(style);
    }

    // ========================================
    // CALENDAR RENDERING
    // ========================================

    function renderCalendar() {

        refreshTasks();

        if (!calendarGrid) return;

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        monthTitle.textContent = currentDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

        calendarGrid.innerHTML = "";

        const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

        weekdays.forEach(day => {
            const element = document.createElement("div");
            element.className = "calendar-weekday";
            element.textContent = day;
            calendarGrid.appendChild(element);
        });

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const todayString = dateToString(new Date());

        // Previous month's days
        const previousMonthDays = new Date(year, month, 0).getDate();

        for (let i = firstDay - 1; i >= 0; i--) {
            const day = previousMonthDays - i;
            const date = new Date(year, month - 1, day);

            createDayCell(date, true);
        }

        // Current month's days
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);

            createDayCell(date, false);
        }

        // Next month's days
        const totalCells = calendarGrid.children.length - 7;
        const remaining = (7 - (totalCells % 7)) % 7;

        for (let day = 1; day <= remaining; day++) {
            const date = new Date(year, month + 1, day);

            createDayCell(date, true);
        }

        function createDayCell(date, isOutsideMonth) {

            const dateString = dateToString(date);

            const dayTasks = tasks.filter(task =>
                task.dueDate === dateString
            );

            const cell = document.createElement("div");

            cell.className = "calendar-day";

            if (isOutsideMonth) {
                cell.classList.add("empty-day");
            }

            if (dateString === todayString) {
                cell.classList.add("current-day");
            }

            const number = document.createElement("span");
            number.className = "day-number";
            number.textContent = date.getDate();

            cell.appendChild(number);

            if (dateString === todayString) {
                const todayLabel = document.createElement("span");
                todayLabel.className = "today-label";
                todayLabel.textContent = "Today";
                cell.appendChild(todayLabel);
            }

            dayTasks.forEach(task => {

                const event = document.createElement("div");

                let eventClass = "low-event";

                if (task.status === "Completed") {
                    eventClass = "completed-event";
                } else if (task.priority === "High") {
                    eventClass = "high-event";
                } else if (task.priority === "Medium") {
                    eventClass = "medium-event";
                }

                event.className = `calendar-event ${eventClass}`;
                event.textContent = task.title;

                event.addEventListener("click", eventClick => {
                    eventClick.stopPropagation();
                    openTaskDetails(task.id);
                });

                cell.appendChild(event);
            });

            cell.addEventListener("click", () => {
                openDayModal(dateString);
            });

            calendarGrid.appendChild(cell);
        }

        renderSidebar();
    }

    // ========================================
    // DAY DETAILS MODAL
    // ========================================

    function openDayModal(dateString) {

        selectedDate = dateString;

        refreshTasks();

        const dayTasks = tasks.filter(task =>
            task.dueDate === dateString
        );

        const modal = createModal();

        modal.innerHTML = `

            <div class="calendar-modal">

                <div class="calendar-modal-header">

                    <div>
                        <h2>${formatDate(dateString)}</h2>
                        <p>${dayTasks.length} task${dayTasks.length === 1 ? "" : "s"} scheduled</p>
                    </div>

                    <button class="calendar-modal-close" data-close>
                        ×
                    </button>

                </div>

                <div class="calendar-modal-section">

                    <h3>Tasks for this day</h3>

                    <div id="dayTaskList"></div>

                    <button class="calendar-add-button" id="addTaskForDay">
                        + Add Task to This Day
                    </button>

                </div>

            </div>

        `;

        const list = modal.querySelector("#dayTaskList");

        if (dayTasks.length === 0) {

            list.innerHTML = `
                <div class="calendar-empty">
                    No tasks scheduled for this day yet.
                </div>
            `;

        } else {

            dayTasks.forEach(task => {

                const item = document.createElement("div");

                item.className = "calendar-task-item";

                const statusColor =
                    task.status === "Completed" ? "#2EAD8A" :
                    task.status === "In Progress" ? "#5686D9" :
                    "#E89A36";

                item.innerHTML = `

                    <div class="calendar-task-info">

                        <strong>${escapeHTML(task.title)}</strong>

                        <p>
                            ${escapeHTML(task.category || "No category")}
                            · ${escapeHTML(task.priority)}
                        </p>

                    </div>

                    <span
                        class="calendar-task-badge"
                        style="background:${statusColor}18;color:${statusColor}"
                    >
                        ${escapeHTML(task.status)}
                    </span>

                `;

                item.addEventListener("click", () => {
                    closeModal();
                    openTaskDetails(task.id);
                });

                list.appendChild(item);
            });
        }

        modal.querySelector("[data-close]").addEventListener("click", closeModal);

        modal.querySelector("#addTaskForDay").addEventListener("click", () => {
            closeModal();
            openAddTaskModal(dateString);
        });
    }

    // ========================================
    // CREATE MODAL
    // ========================================

    function createModal() {

        closeModal();

        const overlay = document.createElement("div");

        overlay.className = "calendar-modal-overlay";

        overlay.addEventListener("click", event => {
            if (event.target === overlay) {
                closeModal();
            }
        });

        document.body.appendChild(overlay);

        return overlay;
    }

    function closeModal() {
        document.querySelectorAll(".calendar-modal-overlay").forEach(modal => {
            modal.remove();
        });
    }

    // ========================================
    // ADD TASK MODAL
    // ========================================

    function openAddTaskModal(dateString) {

        const modal = createModal();

        modal.innerHTML = `

            <div class="calendar-modal">

                <div class="calendar-modal-header">

                    <div>
                        <h2>Add New Task</h2>
                        <p>Your task will be added to the selected date.</p>
                    </div>

                    <button class="calendar-modal-close" data-close>
                        ×
                    </button>

                </div>

                <form id="calendarTaskForm">

                    <div class="calendar-form-field">
                        <label>Task Name</label>
                        <input
                            type="text"
                            id="calendarTaskTitle"
                            placeholder="Enter task name"
                            required
                        >
                    </div>

                    <div class="calendar-form-field">
                        <label>Category</label>
                        <input
                            type="text"
                            id="calendarTaskCategory"
                            placeholder="e.g. University"
                            required
                        >
                    </div>

                    <div class="calendar-form-field">
                        <label>Priority</label>
                        <select id="calendarTaskPriority">
                            <option value="High">High</option>
                            <option value="Medium" selected>Medium</option>
                            <option value="Low">Low</option>
                        </select>
                    </div>

                    <div class="calendar-form-field">
                        <label>Due Date</label>
                        <input
                            type="date"
                            id="calendarTaskDate"
                            value="${dateString}"
                            required
                        >
                    </div>

                    <div class="calendar-form-actions">

                        <button type="button" class="calendar-cancel" data-close>
                            Cancel
                        </button>

                        <button type="submit" class="calendar-save">
                            Add Task
                        </button>

                    </div>

                </form>

            </div>

        `;

        modal.querySelectorAll("[data-close]").forEach(button => {
            button.addEventListener("click", closeModal);
        });

        modal.querySelector("#calendarTaskForm").addEventListener("submit", event => {

            event.preventDefault();

            const title = modal.querySelector("#calendarTaskTitle").value.trim();
            const category = modal.querySelector("#calendarTaskCategory").value.trim();
            const priority = modal.querySelector("#calendarTaskPriority").value;
            const dueDate = modal.querySelector("#calendarTaskDate").value;

            if (!title || !category || !dueDate) return;

            const newTask = {
                id: Date.now() + Math.random(),
                title,
                category,
                priority,
                dueDate,
                status: "Pending",
                notes: "",
                checklist: [],
                previousStatus: "Pending"
            };

            tasks.push(newTask);

            saveTasks();

            closeModal();

            renderCalendar();

            openDayModal(dueDate);
        });

    }

    // ========================================
    // OPEN EXISTING TASK DETAILS
    // ========================================

    function openTaskDetails(id) {

        refreshTasks();

        const task = tasks.find(item => String(item.id) === String(id));

        if (!task) return;

        if (!Array.isArray(task.checklist)) {
            task.checklist = [];
        }

        const modal = createModal();

        modal.innerHTML = `

            <div class="calendar-modal">

                <div class="calendar-modal-header">

                    <div>
                        <h2>${escapeHTML(task.title)}</h2>
                        <p>
                            ${escapeHTML(task.category)}
                            · ${escapeHTML(task.priority)} Priority
                            · ${formatDate(task.dueDate)}
                        </p>
                    </div>

                    <button class="calendar-modal-close" data-close>
                        ×
                    </button>

                </div>

                <div class="calendar-modal-section">

                    <h3>Task Status</h3>

                    <select id="calendarTaskStatus" class="calendar-form-field">
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </select>

                </div>

                <div class="calendar-modal-section">

                    <h3>Notes</h3>

                    <textarea
                        class="calendar-notes"
                        id="calendarTaskNotes"
                        placeholder="Write your task details and notes..."
                    ></textarea>

                </div>

                <div class="calendar-modal-section">

                    <h3>Checklist</h3>

                    <div id="calendarChecklist"></div>

                    <div class="calendar-checklist-add">

                        <input
                            type="text"
                            id="calendarChecklistInput"
                            placeholder="Add a checklist item..."
                        >

                        <button id="calendarChecklistAdd">
                            Add
                        </button>

                    </div>

                </div>

                <p class="calendar-save-message" id="calendarSaveMessage">
                    Changes are saved automatically.
                </p>

            </div>

        `;

        const notesInput = modal.querySelector("#calendarTaskNotes");
        const statusInput = modal.querySelector("#calendarTaskStatus");
        const checklistContainer = modal.querySelector("#calendarChecklist");
        const saveMessage = modal.querySelector("#calendarSaveMessage");

        notesInput.value = task.notes || "";
        statusInput.value = task.status || "Pending";

        function saveTaskChanges() {
            saveTasks();

            saveMessage.textContent = "Changes saved automatically ✓";
        }

        function renderChecklist() {

            checklistContainer.innerHTML = "";

            if (task.checklist.length === 0) {
                checklistContainer.innerHTML = `
                    <p class="calendar-empty">
                        No checklist items yet.
                    </p>
                `;
                return;
            }

            task.checklist.forEach((item, index) => {

                const row = document.createElement("div");

                row.className =
                    `calendar-checklist-row ${item.completed ? "done" : ""}`;

                row.innerHTML = `

                    <input
                        type="checkbox"
                        data-index="${index}"
                        ${item.completed ? "checked" : ""}
                    >

                    <span>${escapeHTML(item.text)}</span>

                `;

                checklistContainer.appendChild(row);
            });
        }

        notesInput.addEventListener("input", () => {
            task.notes = notesInput.value;
            saveTaskChanges();
        });

        statusInput.addEventListener("change", () => {

            if (statusInput.value !== "Completed") {
                task.previousStatus = statusInput.value;
            }

            task.status = statusInput.value;

            saveTaskChanges();
            renderCalendar();
        });

        checklistContainer.addEventListener("change", event => {

            if (!event.target.matches("input[type='checkbox']")) return;

            const index = Number(event.target.dataset.index);

            task.checklist[index].completed = event.target.checked;

            saveTaskChanges();
            renderChecklist();
        });

        modal.querySelector("#calendarChecklistAdd").addEventListener("click", () => {

            const input = modal.querySelector("#calendarChecklistInput");
            const value = input.value.trim();

            if (!value) return;

            task.checklist.push({
                text: value,
                completed: false
            });

            input.value = "";

            saveTaskChanges();
            renderChecklist();
        });

        modal.querySelector("#calendarChecklistInput").addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                modal.querySelector("#calendarChecklistAdd").click();
            }
        });

        modal.querySelector("[data-close]").addEventListener("click", () => {
            saveTaskChanges();
            closeModal();
            renderCalendar();
        });

        renderChecklist();
    }

    // ========================================
    // UPCOMING DEADLINES
    // ========================================

    function renderSidebar() {

        const upcomingCard = document.querySelector(".upcoming-card");
        const overview = document.querySelector(".monthly-overview");

        if (!upcomingCard || !overview) return;

        const today = dateToString(new Date());

        const upcoming = tasks
            .filter(task =>
                task.dueDate &&
                task.dueDate >= today &&
                task.status !== "Completed"
            )
            .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
            .slice(0, 4);

        upcomingCard.querySelectorAll(".deadline-item").forEach(item => {
            item.remove();
        });

        const header = upcomingCard.querySelector(".section-header");

        upcoming.forEach(task => {

            const date = parseDate(task.dueDate);

            const item = document.createElement("div");
            item.className = "deadline-item";

            item.innerHTML = `

                <div class="deadline-date">
                    <strong>${date.getDate()}</strong>
                    <span>${date.toLocaleDateString("en-US", {
                        month: "short"
                    }).toUpperCase()}</span>
                </div>

                <div class="deadline-info">

                    <h3>${escapeHTML(task.title)}</h3>

                    <p>${escapeHTML(task.category || "")}</p>

                    <span class="priority ${escapeHTML(task.priority.toLowerCase())}">
                        ${escapeHTML(task.priority)}
                    </span>

                </div>

            `;

            item.addEventListener("click", () => {
                openTaskDetails(task.id);
            });

            header.after(item);
        });

        if (upcoming.length === 0) {
            const empty = document.createElement("p");
            empty.className = "calendar-empty";
            empty.textContent = "No upcoming deadlines.";
            header.after(empty);
        }

        const total = tasks.length;

        const completed = tasks.filter(task =>
            task.status === "Completed"
        ).length;

        const overdue = tasks.filter(task =>
            task.dueDate &&
            task.dueDate < today &&
            task.status !== "Completed"
        ).length;

        const upcomingCount = tasks.filter(task =>
            task.dueDate &&
            task.dueDate >= today &&
            task.status !== "Completed"
        ).length;

        const stats = overview.querySelectorAll(".overview-stat strong");

        if (stats.length >= 4) {
            stats[0].textContent = total;
            stats[1].textContent = completed;
            stats[2].textContent = upcomingCount;
            stats[3].textContent = overdue;
        }

        const percentage = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        const progressFill = overview.querySelector(".monthly-progress-fill");
        const progressLabel = overview.querySelector(".monthly-progress-label");

        if (progressFill) {
            progressFill.style.width = `${percentage}%`;
        }

        if (progressLabel) {
            progressLabel.textContent =
                `${percentage}% of your tasks completed`;
        }
    }

    // ========================================
    // MONTH NAVIGATION
    // ========================================

    if (navigationButtons.length >= 3) {

        navigationButtons[0].addEventListener("click", () => {
            currentDate.setMonth(currentDate.getMonth() - 1);
            renderCalendar();
        });

        navigationButtons[1].addEventListener("click", () => {
            const today = new Date();

            currentDate = new Date(
                today.getFullYear(),
                today.getMonth(),
                1
            );

            renderCalendar();
        });

        navigationButtons[2].addEventListener("click", () => {
            currentDate.setMonth(currentDate.getMonth() + 1);
            renderCalendar();
        });
    }

    // ========================================
    // INITIALIZE
    // ========================================

    addStyles();
    renderCalendar();

});
