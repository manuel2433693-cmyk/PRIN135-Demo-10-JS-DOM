let todos = [
    { id: "task1", text: "Animation Final Project", hours: 4, completed: false },
    { id: "task2", text: "Project Management Final Project", hours: 6, completed: false },
    { id: "task3", text: "Integrative Programming and Technologies 1 Robot Car", hours: 6, completed: false },
    { id: "task4", text: "Environmental Stewardship", hours: 2, completed: false }
];

let currentFilter = "all";
let nextTaskId = 5;

const list = document.getElementById("task_list");
const input = document.getElementById("taskInput");
const hoursInput = document.getElementById("hours");
const form = input.form;
const addButton = form.querySelector(".add_button");
const countEl = document.querySelector("footer p");
const filterButtons = document.querySelectorAll(".filter-row nav button");
const toggleAllBtn = document.querySelector(".mark-all-done");
const clearCompletedBtn = document.querySelector(".clear-completed");

addButton.type = "submit";
hoursInput.step = "any";

filterButtons.forEach((button) => {
    button.dataset.filter = button.textContent.trim().toLowerCase();
});

function getDifficulty(hours) {
    if (hours > 5) return "Hard";
    if (hours > 2) return "Medium";
    return "Easy";
}

function parseHours(value) {
    const hours = Number(value);
    return Number.isFinite(hours) && hours >= 0 ? hours : 0;
}

function createTodoElement(todo) {
    const task = document.createElement("div");
    task.className = "task";
    task.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = todo.id;
    checkbox.checked = todo.completed;

    const text = document.createElement("label");
    text.htmlFor = checkbox.id;
    text.textContent = todo.text;

    const difficulty = getDifficulty(todo.hours);
    const badge = document.createElement("span");
    badge.className = `difficulty ${difficulty.toLowerCase()}`;
    badge.textContent = `${difficulty} · ${todo.hours}h`;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete_button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${todo.text}`);

    task.append(checkbox, text, badge, deleteButton);
    return task;
}

function visibleTodos() {
    if (currentFilter === "active") return todos.filter((todo) => !todo.completed);
    if (currentFilter === "completed") return todos.filter((todo) => todo.completed);
    return todos;
}

function render() {
    list.replaceChildren(...visibleTodos().map(createTodoElement));

    const remaining = todos.filter((todo) => !todo.completed);
    const hoursLeft = remaining.reduce((total, todo) => total + todo.hours, 0);
    const formattedHours = hoursLeft.toLocaleString("en-US", {
        maximumFractionDigits: 10
    });

    const itemLabel = remaining.length === 1 ? "item" : "items";
    const hourLabel = hoursLeft === 1 ? "hour" : "hours";
    countEl.textContent = `${remaining.length} ${itemLabel} left · ${formattedHours} ${hourLabel} remaining`;

    filterButtons.forEach((button) => {
        const selected = button.dataset.filter === currentFilter;
        button.classList.toggle("selected", selected);
        button.setAttribute("aria-pressed", String(selected));
    });

    toggleAllBtn.hidden = todos.length === 0;
    toggleAllBtn.textContent = remaining.length === 0 ? "Mark all active" : "Mark all done";
    clearCompletedBtn.hidden = !todos.some((todo) => todo.completed);
}

function addTodo(text, hours) {
    todos.push({
        id: `task${nextTaskId++}`,
        text,
        hours,
        completed: false
    });

    render();
}

function deleteTodo(id) {
    todos = todos.filter((todo) => todo.id !== id);
    render();
}

function toggleAll() {
    const markDone = todos.some((todo) => !todo.completed);

    todos.forEach((todo) => {
        todo.completed = markDone;
    });

    render();
}

function clearCompleted() {
    todos = todos.filter((todo) => !todo.completed);
    render();
}

function editInPlace(target, todo, field) {
    const editingHours = field === "hours";
    const editor = document.createElement("input");
    editor.type = editingHours ? "number" : "text";
    editor.value = todo[field];
    editor.setAttribute("aria-label", editingHours ? "Edit task hours" : "Edit task name");

    if (editingHours) {
        editor.min = "0";
        editor.step = "any";
        editor.style.width = "5em";
    } else {
        editor.required = true;
        editor.style.flex = "1";
        editor.style.minWidth = "0";
    }

    editor.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            target.closest(".task");
            editor.replaceWith(target);
            return;
        }

        if (event.key !== "Enter") return;
        event.preventDefault();

        if (!editingHours && !editor.value.trim()) {
            editor.value = "";
        }

        if (!editor.reportValidity()) return;

        todo[field] = editingHours ? parseHours(editor.value) : editor.value.trim();
        render();
    });

    target.replaceWith(editor);
    editor.focus();
    editor.select();
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = input.value.trim();
    if (!text) {
        input.value = "";
        input.reportValidity();
        return;
    }

    addTodo(text, parseHours(hoursInput.value));
    form.reset();
    input.focus();
});

list.addEventListener("click", (event) => {
    if (event.target.matches("label")) {
        event.preventDefault();
    }

    if (event.target.matches(".delete_button")) {
        deleteTodo(event.target.closest(".task").dataset.id);
    }
});

list.addEventListener("change", (event) => {
    if (!event.target.matches('input[type="checkbox"]')) return;

    const id = event.target.closest(".task").dataset.id;
    const todo = todos.find((item) => item.id === id);
    if (!todo) return;

    todo.completed = event.target.checked;
    render();
});

list.addEventListener("dblclick", (event) => {
    const target = event.target;
    if (!target.matches("label, .difficulty")) return;

    const id = target.closest(".task").dataset.id;
    const todo = todos.find((item) => item.id === id);
    if (!todo) return;

    editInPlace(target, todo, target.matches(".difficulty") ? "hours" : "text");
});

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;
        render();
    });
});

toggleAllBtn.addEventListener("click", toggleAll);
clearCompletedBtn.addEventListener("click", clearCompleted);

render();