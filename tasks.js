// ========================================
// TASKLY - TASK MANAGEMENT
// ES6 Classes + Pagination + Task Details
// ========================================

class Task {
    constructor(title, category, priority, dueDate, status = "Pending") {
        this.id = Date.now() + Math.random();
        this.title = title;
        this.category = category;
        this.priority = priority;
        this.dueDate = dueDate;
        this.status = status;
        this.notes = "";
        this.checklist = [];
        this.previousStatus = "Pending";
    }
}

class TaskManager {
    constructor() {
        this.storageKey = "taskly-tasks";
        this.tasksPerPage = 10;
        this.currentPage = 1;

        this.tasks = this.loadTasks();

        const requestedFilter = new URLSearchParams(window.location.search).get("filter");

        const filterMap = {
            all: "All Tasks",
            "in-progress": "In Progress",
            completed: "Completed",
            overdue: "Overdue"
        };

        this.currentFilter = filterMap[requestedFilter] || "All Tasks";
        this.hasRequestedFilter = Boolean(filterMap[requestedFilter]);
        this.searchText = "";

        this.tableBody = document.querySelector(".tasks-table tbody");

        this.addButton = document.querySelector(
            ".tasks-page-header .add-task-button"
        );

        this.searchInput = document.getElementById("taskSearch");
        this.filterButtons = document.querySelectorAll(".filter-button");

        this.init();
    }

    // ========================================
    // LOAD TASKS
    // ========================================

    loadTasks() {
        const savedTasks = localStorage.getItem(this.storageKey);

        if (savedTasks) {
            try {
                const tasks = JSON.parse(savedTasks);

                return tasks.map(task => ({
                    ...task,
                    notes: task.notes || "",
                    checklist: Array.isArray(task.checklist) ? task.checklist : [],
                    previousStatus: task.previousStatus || "Pending"
                }));

            } catch (error) {
                console.error("Could not load saved tasks:", error);
            }
        }

        const rows = document.querySelectorAll(".tasks-table tbody tr");

        return Array.from(rows).map(row => {
            const cells = row.querySelectorAll("td");

            if (cells.length < 5) return null;

            const titleElement = cells[0].querySelector(
                ".table-task-name span:last-child"
            );

            const title = titleElement
                ? titleElement.textContent.trim()
                : cells[0].textContent.trim();

            const category = cells[1].textContent.trim();
            const priority = cells[2].textContent.trim();
            const dateText = cells[3].textContent.trim();
            const status = cells[4].textContent.trim();

            const date = new Date(dateText);

            const dueDate = !isNaN(date.getTime())
                ? [
                    date.getFullYear(),
                    String(date.getMonth() + 1).padStart(2, "0"),
                    String(date.getDate()).padStart(2, "0")
                ].join("-")
                : "";

            return {
                id: Date.now() + Math.random(),
                title,
                category,
                priority,
                dueDate,
                status,
                notes: "",
                checklist: [],
                previousStatus: status === "Completed" ? "Pending" : status
            };

        }).filter(Boolean);
    }

    // ========================================
    // INITIALIZE
    // ========================================

    init() {
        this.addStyles();
        this.createDetailsModal();

        if (this.hasRequestedFilter) {
            this.filterButtons.forEach(button => {
                button.classList.toggle(
                    "active",
                    button.textContent.trim() === this.currentFilter
                );
            });
        }

        this.saveTasks();
        this.renderTasks();
        this.bindEvents();
    }

    // ========================================
    // DYNAMIC STYLES
    // ========================================

    addStyles() {
        if (document.getElementById("tasklyDynamicStyles")) return;

        const style = document.createElement("style");
        style.id = "tasklyDynamicStyles";

        style.textContent = `

            .status-select {
                appearance: none;
                border: none;
                outline: none;
                padding: 7px 25px 7px 10px;
                border-radius: 7px;
                font-family: inherit;
                font-size: 10px;
                font-weight: 600;
                cursor: pointer;
                background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M2 3.5l3 3 3-3' fill='none' stroke='%23687087' stroke-width='1.2'/%3E%3C/svg%3E");
                background-repeat: no-repeat;
                background-position: right 8px center;
            }

            .status-select.pending {
                background-color: var(--orange-light);
                color: var(--orange);
            }

            .status-select.in-progress {
                background-color: #E8F0FF;
                color: #5686D9;
            }

            .status-select.completed {
                background-color: var(--green-light);
                color: var(--green);
            }

            .status-select option {
                background-color: var(--white);
                color: var(--text-dark);
            }

            .empty-tasks-message {
                text-align: center;
                padding: 45px 20px !important;
                color: var(--text-light) !important;
                font-size: 13px !important;
            }

            .pagination {
                display: flex;
                align-items: center;
                justify-content: flex-end;
                gap: 6px;
            }

            .pagination button {
                min-width: 32px;
                height: 32px;
                padding: 0 9px;
                background: var(--white);
                border: 1px solid var(--border);
                border-radius: 8px;
                color: var(--text-medium);
                font-size: 11px;
                cursor: pointer;
                transition: 0.2s ease;
            }

            .pagination button:hover:not(:disabled):not(.current-page) {
                background: var(--primary-light);
                color: var(--primary);
                border-color: var(--primary-light);
            }

            .pagination button.current-page {
                background: var(--primary);
                border-color: var(--primary);
                color: white;
            }

            .pagination button:disabled {
                opacity: 0.35;
                cursor: not-allowed;
            }

            .task-modal-content {
                background: var(--white);
                color: var(--text-dark);
                width: 100%;
                max-width: 480px;
                padding: 30px;
                border-radius: 20px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.2);
                animation: modalAppear 0.2s ease;
            }

            #taskModal {
                position: fixed;
                inset: 0;
                background: rgba(25, 26, 42, 0.55);
                backdrop-filter: blur(4px);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
                z-index: 9999;
            }

            @keyframes modalAppear {
                from {
                    opacity: 0;
                    transform: translateY(12px) scale(0.98);
                }
                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }

            .task-modal-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 25px;
            }

            .task-modal-header h2 {
                font-size: 22px;
                margin-bottom: 7px;
            }

            .task-modal-header p {
                color: var(--text-medium);
                font-size: 13px;
            }

            .modal-close {
                background: var(--background);
                color: var(--text-medium);
                width: 34px;
                height: 34px;
                border-radius: 9px;
                font-size: 23px;
            }

            .modal-field {
                display: flex;
                flex-direction: column;
                gap: 9px;
                margin-bottom: 19px;
                min-width: 0;
            }

            .modal-field label {
                font-size: 12px;
                font-weight: 600;
                color: var(--text-dark);
            }

            .modal-field input,
            .modal-field select {
                width: 100%;
                height: 46px;
                padding: 0 13px;
                border: 1px solid var(--border);
                border-radius: 10px;
                background: var(--background);
                color: var(--text-dark);
                font: inherit;
                font-size: 13px;
                outline: none;
                transition: 0.2s ease;
            }

            .modal-field input:focus,
            .modal-field select:focus {
                border-color: var(--primary);
                box-shadow: 0 0 0 3px rgba(113,101,227,0.1);
            }

            .modal-row {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 14px;
            }

            .task-modal-actions {
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                margin-top: 12px;
            }

            .task-modal-actions button {
                padding: 12px 20px;
                border-radius: 10px;
                font-size: 12px;
                font-weight: 600;
                transition: 0.2s ease;
            }

            .modal-cancel {
                background: var(--background);
                color: var(--text-medium);
            }

            .modal-save {
                background: var(--primary);
                color: white;
            }

            .modal-save:hover {
                background: var(--primary-hover);
                transform: translateY(-1px);
            }

            .modal-cancel:hover {
                background: var(--border);
            }

            /* Task details modal */

            #taskDetailsModal {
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

            .task-details-content {
                width: 100%;
                max-width: 650px;
                max-height: 90vh;
                overflow-y: auto;
                background: var(--white);
                color: var(--text-dark);
                border-radius: 18px;
                padding: 30px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.2);
                animation: modalAppear 0.2s ease;
            }

            .details-top {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                gap: 15px;
                margin-bottom: 25px;
            }

            .details-top h2 {
                font-size: 22px;
                margin-bottom: 8px;
                overflow-wrap: anywhere;
            }

            .details-top p {
                color: var(--text-light);
                font-size: 11px;
            }

            .details-close {
                width: 35px;
                height: 35px;
                flex-shrink: 0;
                border-radius: 9px;
                background: var(--background);
                color: var(--text-medium);
                font-size: 22px;
            }

            .details-section {
                margin-bottom: 24px;
            }

            .details-section h3 {
                font-size: 13px;
                margin-bottom: 12px;
            }

            .details-notes {
                width: 100%;
                min-height: 160px;
                resize: vertical;
                border: 1px solid var(--border);
                border-radius: 11px;
                padding: 14px;
                background: var(--background);
                color: var(--text-dark);
                font-family: inherit;
                font-size: 12px;
                line-height: 1.7;
                outline: none;
            }

            .details-notes:focus {
                border-color: var(--primary);
            }

            .checklist-input-row {
                display: flex;
                gap: 9px;
                margin-bottom: 14px;
            }

            .checklist-input {
                flex: 1;
                min-width: 0;
                border: 1px solid var(--border);
                border-radius: 9px;
                padding: 11px 13px;
                background: var(--background);
                color: var(--text-dark);
                font-family: inherit;
                font-size: 12px;
                outline: none;
            }

            .checklist-input:focus {
                border-color: var(--primary);
            }

            .checklist-add {
                padding: 0 16px;
                border-radius: 9px;
                background: var(--primary);
                color: white;
                font-size: 12px;
                font-weight: 600;
            }

            .checklist-list {
                display: flex;
                flex-direction: column;
                gap: 10px;
            }

            .checklist-item {
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 11px 12px;
                border: 1px solid var(--border);
                border-radius: 9px;
                background: var(--white);
            }

            .checklist-item input {
                width: 16px;
                height: 16px;
                accent-color: var(--primary);
                cursor: pointer;
                flex-shrink: 0;
            }

            .checklist-item span {
                flex: 1;
                min-width: 0;
                overflow-wrap: anywhere;
                font-size: 12px;
                color: var(--text-dark);
            }

            .checklist-item.done span {
                text-decoration: line-through;
                color: var(--text-light);
            }
                            .checklist-delete {
                background: transparent;
                color: var(--red);
                font-size: 17px;
                padding: 3px 6px;
            }

            .checklist-empty {
                color: var(--text-light);
                font-size: 11px;
                padding: 10px 0;
            }

            .details-footer {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 12px;
                border-top: 1px solid var(--border);
                padding-top: 18px;
                margin-top: 20px;
            }

            .details-save-status {
                font-size: 10px;
                color: var(--green);
            }

            .details-done-button {
                padding: 11px 19px;
                border-radius: 9px;
                background: var(--primary);
                color: white;
                font-size: 11px;
                font-weight: 600;
            }

            .task-title-button {
                background: transparent;
                color: inherit;
                padding: 0;
                text-align: left;
                font: inherit;
                cursor: pointer;
            }

            .task-title-button:hover {
                color: var(--primary);
            }

            .table-checkbox {
                width: 18px;
                height: 18px;
                border: 1.5px solid #D8DBE5;
                border-radius: 5px;
                flex-shrink: 0;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                background: transparent;
                color: white;
                font-size: 12px;
                padding: 0;
            }

            .table-checkbox.checked {
                background: var(--green);
                border-color: var(--green);
            }

            .table-checkbox:hover {
                border-color: var(--green);
            }

            .completed-task-title {
                text-decoration: line-through;
                color: var(--text-light) !important;
            }

            @media (max-width: 480px) {
                .task-modal-content {
                    padding: 22px;
                }

                .modal-row {
                    grid-template-columns: 1fr;
                    gap: 0;
                }

                .tasks-table-footer {
                    flex-wrap: wrap;
                }

                .task-details-content {
                    padding: 20px;
                }

                .details-footer {
                    align-items: flex-start;
                    flex-direction: column;
                }
            }

        `;

        document.head.appendChild(style);
    }

    // ========================================
    // SAVE TASKS
    // ========================================

    saveTasks() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.tasks));
    }

    // ========================================
    // SORT TASKS
    // ========================================

    sortTasks() {
        const priorityOrder = {
            High: 1,
            Medium: 2,
            Low: 3
        };

        this.tasks.sort((a, b) => {
            const priorityDifference =
                priorityOrder[a.priority] - priorityOrder[b.priority];

            if (priorityDifference !== 0) {
                return priorityDifference;
            }

            return new Date(a.dueDate) - new Date(b.dueDate);
        });
    }

    // ========================================
    // DATE
    // ========================================

    getTodayDate() {
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // ========================================
    // FILTER TASKS
    // ========================================

    getFilteredTasks() {
        return this.tasks.filter(task => {
            const matchesOverdue =
                this.currentFilter === "Overdue" &&
                task.status !== "Completed" &&
                task.dueDate &&
                task.dueDate < this.getTodayDate();

            const matchesFilter =
                this.currentFilter === "All Tasks" ||
                task.status === this.currentFilter ||
                matchesOverdue;

            const matchesSearch =
                task.title.toLowerCase().includes(this.searchText) ||
                task.category.toLowerCase().includes(this.searchText);

            return matchesFilter && matchesSearch;
        });
    }

    // ========================================
    // RENDER TASKS
    // ========================================

    renderTasks() {
        if (!this.tableBody) return;

        this.sortTasks();

        const filteredTasks = this.getFilteredTasks();
        const totalPages = Math.ceil(filteredTasks.length / this.tasksPerPage);

        if (totalPages === 0) {
            this.currentPage = 1;
        } else if (this.currentPage > totalPages) {
            this.currentPage = totalPages;
        }

        const startIndex = (this.currentPage - 1) * this.tasksPerPage;
        const currentTasks = filteredTasks.slice(
            startIndex,
            startIndex + this.tasksPerPage
        );

        this.tableBody.innerHTML = "";

        if (currentTasks.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-tasks-message">
                        No tasks found.
                    </td>
                </tr>
            `;
        } else {
            currentTasks.forEach(task => {
                const row = document.createElement("tr");

                const priorityClass = task.priority.toLowerCase();
                const statusClass = task.status.toLowerCase().replace(" ", "-");
                const isCompleted = task.status === "Completed";

                row.innerHTML = `
                    <td>
                        <div class="table-task-name">

                            <button
                                type="button"
                                class="table-checkbox ${isCompleted ? "checked" : ""}"
                                data-action="toggle-complete"
                                data-id="${task.id}"
                                aria-label="${isCompleted ? "Mark as incomplete" : "Mark as completed"}"
                            >${isCompleted ? "✓" : ""}</button>

                            <button
                                type="button"
                                class="task-title-button ${isCompleted ? "completed-task-title" : ""}"
                                data-action="details"
                                data-id="${task.id}"
                            >
                                ${this.escapeHTML(task.title)}
                            </button>

                        </div>
                    </td>

                    <td>${this.escapeHTML(task.category)}</td>

                    <td>
                        <span class="priority ${priorityClass}">
                            ${this.escapeHTML(task.priority)}
                        </span>
                    </td>

                    <td>${this.formatDate(task.dueDate)}</td>

                    <td>
                        <select
                            class="status-select ${statusClass}"
                            data-action="status"
                            data-id="${task.id}"
                            aria-label="Change task status"
                        >
                            <option value="Pending"
                                ${task.status === "Pending" ? "selected" : ""}>
                                Pending
                            </option>

                            <option value="In Progress"
                                ${task.status === "In Progress" ? "selected" : ""}>
                                In Progress
                            </option>

                            <option value="Completed"
                                ${task.status === "Completed" ? "selected" : ""}>
                                Completed
                            </option>
                        </select>
                    </td>

                    <td>
                        <div class="table-actions">

                            <button
                                type="button"
                                class="edit-action"
                                data-action="edit"
                                data-id="${task.id}"
                                aria-label="Edit task"
                            >✎</button>

                            <button
                                type="button"
                                class="delete-action"
                                data-action="delete"
                                data-id="${task.id}"
                                aria-label="Delete task"
                            >×</button>

                        </div>
                    </td>
                `;

                this.tableBody.appendChild(row);
            });
        }

        this.updateStatistics();

        this.updateTableText(
            filteredTasks.length,
            startIndex,
            currentTasks.length
        );

        this.renderPagination(totalPages);
    }

    // ========================================
    // PAGINATION
    // ========================================

    renderPagination(totalPages) {
        const pagination = document.querySelector(".pagination");

        if (!pagination) return;

        pagination.innerHTML = "";

        if (totalPages <= 1) {
            pagination.style.display = "none";
            return;
        }

        pagination.style.display = "flex";

        const previousButton = document.createElement("button");
        previousButton.type = "button";
        previousButton.textContent = "←";
        previousButton.disabled = this.currentPage === 1;

        previousButton.addEventListener("click", () => {
            if (this.currentPage > 1) {
                this.currentPage--;
                this.renderTasks();
            }
        });

        pagination.appendChild(previousButton);

        for (let page = 1; page <= totalPages; page++) {
            const pageButton = document.createElement("button");

            pageButton.type = "button";
            pageButton.textContent = page;

            if (page === this.currentPage) {
                pageButton.classList.add("current-page");
                pageButton.setAttribute("aria-current", "page");
            }

            pageButton.addEventListener("click", () => {
                this.currentPage = page;
                this.renderTasks();
            });

            pagination.appendChild(pageButton);
        }

        const nextButton = document.createElement("button");
        nextButton.type = "button";
        nextButton.textContent = "→";
        nextButton.disabled = this.currentPage === totalPages;

        nextButton.addEventListener("click", () => {
            if (this.currentPage < totalPages) {
                this.currentPage++;
                this.renderTasks();
            }
        });

        pagination.appendChild(nextButton);
    }
        // ========================================
    // HTML SAFETY
    // ========================================

    escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => {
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
    // FORMAT DATE
    // ========================================

    formatDate(date) {
        if (!date) return "-";

        const [year, month, day] = date.split("-").map(Number);
        const parsedDate = new Date(year, month - 1, day);

        return parsedDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
    }

    // ========================================
    // CREATE TASK DETAILS MODAL
    // ========================================

    createDetailsModal() {
        if (document.getElementById("taskDetailsModal")) return;

        const modal = document.createElement("div");

        modal.id = "taskDetailsModal";
        modal.style.display = "none";

        modal.innerHTML = `
            <div class="task-details-content">

                <div class="details-top">
                    <div>
                        <h2 id="detailsTaskTitle">Task Details</h2>
                        <p id="detailsTaskInfo"></p>
                    </div>

                    <button
                        type="button"
                        class="details-close"
                        id="closeDetailsModal"
                        aria-label="Close"
                    >&times;</button>
                </div>

                <div class="details-section">
                    <h3>Notes</h3>

                    <textarea
                        id="taskNotes"
                        class="details-notes"
                        placeholder="Write your task details, ideas, or reminders here..."
                    ></textarea>
                </div>

                <div class="details-section">

                    <h3>Checklist</h3>

                    <div class="checklist-input-row">

                        <input
                            type="text"
                            id="checklistInput"
                            class="checklist-input"
                            placeholder="Add a checklist item..."
                        >

                        <button
                            type="button"
                            id="addChecklistItem"
                            class="checklist-add"
                        >
                            + Add
                        </button>

                    </div>

                    <div id="checklistList" class="checklist-list"></div>

                </div>

                <div class="details-footer">

                    <span class="details-save-status" id="detailsSaveStatus">
                        Changes are saved automatically.
                    </span>

                    <button
                        type="button"
                        class="details-done-button"
                        id="detailsDoneButton"
                    >
                        Done
                    </button>

                </div>

            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector("#closeDetailsModal").addEventListener("click", () => {
            this.closeDetailsModal();
        });

        modal.querySelector("#detailsDoneButton").addEventListener("click", () => {
            this.closeDetailsModal();
        });

        modal.addEventListener("click", event => {
            if (event.target === modal) {
                this.closeDetailsModal();
            }
        });

        modal.querySelector("#taskNotes").addEventListener("input", event => {
            const task = this.activeDetailsTask;

            if (!task) return;

            task.notes = event.target.value;
            this.saveTasks();

            modal.querySelector("#detailsSaveStatus").textContent =
                "Saved automatically ✓";
        });

        modal.querySelector("#addChecklistItem").addEventListener("click", () => {
            this.addChecklistItem();
        });

        modal.querySelector("#checklistInput").addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                this.addChecklistItem();
            }
        });

        modal.querySelector("#checklistList").addEventListener("change", event => {
            if (!event.target.matches(".checklist-checkbox")) return;

            const index = Number(event.target.dataset.index);
            const task = this.activeDetailsTask;

            if (!task || !task.checklist[index]) return;

            task.checklist[index].completed = event.target.checked;

            this.saveTasks();
            this.renderChecklist();

        });

        modal.querySelector("#checklistList").addEventListener("click", event => {
            const deleteButton = event.target.closest(".checklist-delete");

            if (!deleteButton) return;

            const index = Number(deleteButton.dataset.index);
            const task = this.activeDetailsTask;

            if (!task) return;

            task.checklist.splice(index, 1);

            this.saveTasks();
            this.renderChecklist();
        });
    }

    // ========================================
    // OPEN TASK DETAILS
    // ========================================

    openDetailsModal(id) {
        const task = this.tasks.find(item => String(item.id) === id);

        if (!task) return;

        this.activeDetailsTask = task;

        const modal = document.getElementById("taskDetailsModal");

        modal.querySelector("#detailsTaskTitle").textContent = task.title;

        modal.querySelector("#detailsTaskInfo").textContent =
            `${task.category} • ${task.priority} Priority • Due ${this.formatDate(task.dueDate)}`;

        modal.querySelector("#taskNotes").value = task.notes || "";

        modal.querySelector("#detailsSaveStatus").textContent =
            "Changes are saved automatically.";

        modal.style.display = "flex";

        this.renderChecklist();
    }

    // ========================================
    // CLOSE TASK DETAILS
    // ========================================

    closeDetailsModal() {
        const modal = document.getElementById("taskDetailsModal");

        if (modal) {
            modal.style.display = "none";
        }

        this.activeDetailsTask = null;

        this.renderTasks();
    }

    // ========================================
    // ADD CHECKLIST ITEM
    // ========================================

    addChecklistItem() {
        const input = document.getElementById("checklistInput");
        const value = input.value.trim();

        if (!value || !this.activeDetailsTask) return;

        this.activeDetailsTask.checklist.push({
            text: value,
            completed: false
        });

        input.value = "";

        this.saveTasks();
        this.renderChecklist();

        input.focus();
    }

    // ========================================
    // RENDER CHECKLIST
    // ========================================

    renderChecklist() {
        const list = document.getElementById("checklistList");
        const task = this.activeDetailsTask;

        if (!list || !task) return;

        list.innerHTML = "";

        if (!task.checklist || task.checklist.length === 0) {
            list.innerHTML = `
                <p class="checklist-empty">
                    No checklist items yet. Add your first item above.
                </p>
            `;

            return;
        }

        task.checklist.forEach((item, index) => {
            const checklistItem = document.createElement("div");

            checklistItem.className =
                `checklist-item ${item.completed ? "done" : ""}`;

            checklistItem.innerHTML = `
                <input
                    type="checkbox"
                    class="checklist-checkbox"
                    data-index="${index}"
                    ${item.completed ? "checked" : ""}
                    aria-label="Complete checklist item"
                >

                <span>${this.escapeHTML(item.text)}</span>

                <button
                    type="button"
                    class="checklist-delete"
                    data-index="${index}"
                    aria-label="Delete checklist item"
                >
                    ×
                </button>
            `;

            list.appendChild(checklistItem);
        });
    }

    // ========================================
    // TOGGLE TASK COMPLETION
    // ========================================

    toggleTaskCompletion(id) {
        const task = this.tasks.find(item => String(item.id) === id);

        if (!task) return;

        if (task.status === "Completed") {
            task.status = task.previousStatus || "Pending";
            delete task.completedAt;
        } else {
            task.previousStatus = task.status || "Pending";
            task.status = "Completed";
            task.completedAt = new Date().toISOString();
        }

        this.saveTasks();
        this.renderTasks();
    }
        // ========================================
    // ADD / EDIT TASK MODAL
    // ========================================

    showTaskModal(task = null) {
        let modal = document.getElementById("taskModal");

        if (!modal) {
            modal = document.createElement("div");
            modal.id = "taskModal";

            modal.innerHTML = `
                <div class="task-modal-content">

                    <div class="task-modal-header">
                        <div>
                            <h2 id="taskModalTitle">Add New Task</h2>
                            <p>Fill in the details below.</p>
                        </div>

                        <button
                            type="button"
                            id="closeTaskModal"
                            class="modal-close"
                            aria-label="Close"
                        >&times;</button>
                    </div>

                    <form id="taskModalForm">

                        <div class="modal-field">
                            <label for="modalTaskTitle">Task Name</label>
                            <input
                                id="modalTaskTitle"
                                type="text"
                                placeholder="Enter task name"
                                required
                            >
                        </div>

                        <div class="modal-field">
                            <label for="modalTaskCategory">Category</label>
                            <input
                                id="modalTaskCategory"
                                type="text"
                                placeholder="e.g. University, Assignment"
                                required
                            >
                        </div>

                        <div class="modal-row">

                            <div class="modal-field">
                                <label for="modalTaskPriority">Priority</label>
                                <select id="modalTaskPriority">
                                    <option value="High">High</option>
                                    <option value="Medium" selected>Medium</option>
                                    <option value="Low">Low</option>
                                </select>
                            </div>

                            <div class="modal-field">
                                <label for="modalTaskDate">Due Date</label>
                                <input
                                    id="modalTaskDate"
                                    type="date"
                                    required
                                >
                            </div>

                        </div>

                        <div class="task-modal-actions">

                            <button
                                type="button"
                                id="cancelTaskModal"
                                class="modal-cancel"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                class="modal-save"
                            >
                                Add Task
                            </button>

                        </div>

                    </form>
                </div>
            `;

            document.body.appendChild(modal);

            modal.querySelector("#closeTaskModal").addEventListener("click", () => {
                modal.remove();
            });

            modal.querySelector("#cancelTaskModal").addEventListener("click", () => {
                modal.remove();
            });

            modal.addEventListener("click", event => {
                if (event.target === modal) {
                    modal.remove();
                }
            });
        }

        modal.querySelector("#taskModalTitle").textContent =
            task ? "Edit Task" : "Add New Task";

        modal.querySelector(".modal-save").textContent =
            task ? "Save Changes" : "Add Task";

        modal.querySelector("#modalTaskTitle").value =
            task ? task.title : "";

        modal.querySelector("#modalTaskCategory").value =
            task ? task.category : "";

        modal.querySelector("#modalTaskPriority").value =
            task ? task.priority : "Medium";

        modal.querySelector("#modalTaskDate").value =
            task ? task.dueDate : "";

        const form = modal.querySelector("#taskModalForm");

        form.onsubmit = event => {
            event.preventDefault();

            const title = modal.querySelector("#modalTaskTitle").value.trim();
            const category = modal.querySelector("#modalTaskCategory").value.trim();
            const priority = modal.querySelector("#modalTaskPriority").value;
            const dueDate = modal.querySelector("#modalTaskDate").value;

            if (!title || !category || !this.isValidDate(dueDate)) {
                alert("Please complete all fields with valid information.");
                return;
            }

            if (task) {
                task.title = title;
                task.category = category;
                task.priority = priority;
                task.dueDate = dueDate;
            } else {
                this.tasks.push(
                    new Task(title, category, priority, dueDate)
                );
            }

            this.currentPage = 1;
            this.saveTasks();
            this.renderTasks();
            modal.remove();
        };
    }

    // ========================================
    // ADD TASK
    // ========================================

    addTask() {
        this.showTaskModal();
    }

    // ========================================
    // EDIT TASK
    // ========================================

    editTask(id) {
        const task = this.tasks.find(item => String(item.id) === id);

        if (!task) return;

        this.showTaskModal(task);
    }

    // ========================================
    // DELETE TASK
    // ========================================

   
    deleteTask(id) {
        this.tasks = this.tasks.filter(
            task => String(task.id) !== String(id)
        );

        this.saveTasks();
        this.renderTasks();
    }


    // ========================================
    // CHANGE STATUS
    // ========================================

    changeStatus(id, newStatus) {
        const task = this.tasks.find(item => String(item.id) === id);

        if (!task) return;

        if (newStatus === "Completed" && task.status !== "Completed") {
            task.previousStatus = task.status || "Pending";
            task.completedAt = new Date().toISOString();
        } else if (newStatus !== "Completed") {
            task.previousStatus = newStatus;
            delete task.completedAt;
        }

        task.status = newStatus;

        this.saveTasks();
        this.renderTasks();
    }

    // ========================================
    // UPDATE STATISTICS
    // ========================================

    updateStatistics() {
        const total = this.tasks.length;

        const pending = this.tasks.filter(
            task => task.status === "Pending"
        ).length;

        const inProgress = this.tasks.filter(
            task => task.status === "In Progress"
        ).length;

        const completed = this.tasks.filter(
            task => task.status === "Completed"
        ).length;

        const statistics = document.querySelectorAll(".task-stat-card h2");

        if (statistics.length >= 4) {
            statistics[0].textContent = total;
            statistics[1].textContent = pending;
            statistics[2].textContent = inProgress;
            statistics[3].textContent = completed;
        }

        const totalText = document.querySelector(".all-tasks-header p");

        if (totalText) {
            totalText.textContent = `You have ${total} tasks in total.`;
        }
    }

    // ========================================
    // UPDATE TABLE FOOTER
    // ========================================

    updateTableText(total, startIndex, visibleCount) {
        const footerText = document.querySelector(".tasks-table-footer > p");

        if (!footerText) return;

        if (total === 0) {
            footerText.textContent = "No tasks to display";
            return;
        }

        const firstTask = startIndex + 1;
        const lastTask = startIndex + visibleCount;

        footerText.textContent =
            `Showing ${firstTask}–${lastTask} of ${total} tasks`;
    }

    // ========================================
    // SEARCH TASKS
    // ========================================

    searchTasks(value) {
        this.searchText = value.toLowerCase().trim();
        this.currentPage = 1;
        this.renderTasks();
    }

    // ========================================
    // FILTER TASKS
    // ========================================

    filterTasks(filter) {
        this.currentFilter = filter;
        this.currentPage = 1;
        this.renderTasks();
    }

    // ========================================
    // VALIDATE DATE
    // ========================================

    isValidDate(value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return false;
        }

        const [year, month, day] = value.split("-").map(Number);
        const date = new Date(year, month - 1, day);

        return (
            date.getFullYear() === year &&
            date.getMonth() === month - 1 &&
            date.getDate() === day
        );
    }

    // ========================================
    // BIND EVENTS
    // ========================================

    bindEvents() {
        if (this.addButton) {
            this.addButton.addEventListener("click", () => {
                this.addTask();
            });
        }

        if (this.searchInput) {
            this.searchInput.addEventListener("input", event => {
                this.searchTasks(event.target.value);
            });
        }

        this.filterButtons.forEach(button => {
            button.addEventListener("click", () => {
                this.filterButtons.forEach(item => {
                    item.classList.remove("active");
                });

                button.classList.add("active");

                this.filterTasks(button.textContent.trim());
            });
        });

        if (this.tableBody) {

            // Task title, checkbox, edit and delete actions
            this.tableBody.addEventListener("click", event => {

                const button = event.target.closest("button[data-action]");

                if (!button) return;

                const action = button.dataset.action;
                const id = button.dataset.id;

                if (action === "details") {
                    this.openDetailsModal(id);
                }

                if (action === "toggle-complete") {
                    this.toggleTaskCompletion(id);
                }

                if (action === "edit") {
                    this.editTask(id);
                }

                if (action === "delete") {
                    this.deleteTask(id);
                }
            });

            // Status dropdown
            this.tableBody.addEventListener("change", event => {
                if (!event.target.matches(".status-select")) return;

                const id = event.target.dataset.id;
                const newStatus = event.target.value;

                this.changeStatus(id, newStatus);
            });
        }
    }
}

// ========================================
// START APPLICATION
// ========================================

document.addEventListener("DOMContentLoaded", () => {
    if (document.querySelector(".tasks-table")) {
        new TaskManager();
    }
});