const STORAGE_KEY = "myTasks";

let tasks = loadTasks();
let currentFilter = "all";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const totalCount = document.getElementById("totalCount");
const emptyMessage = document.getElementById("emptyMessage");
const clearCompletedButton = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter");

// Read saved tasks safely when the app starts.
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

// Store the current task array as JSON text.
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Add a task when the form is submitted (button or Enter key).
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }

  tasks.push({
    id: Date.now(),
    text,
    done: false
  });

  saveTasks();
  taskInput.value = "";
  renderTasks();
  taskInput.focus();
});

// Build the visible list from the tasks array.
function renderTasks() {
  taskList.replaceChildren();

  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  visibleTasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = "task-item";
    if (task.done) item.classList.add("completed");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.done;
    checkbox.dataset.action = "toggle";
    checkbox.dataset.id = String(task.id);
    checkbox.setAttribute("aria-label", `Mark ${task.text} as complete`);

    const text = document.createElement("span");
    text.className = "task-text";
    // textContent keeps user-entered text from being interpreted as HTML.
    text.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = String(task.id);
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);

    item.append(checkbox, text, deleteButton);
    taskList.appendChild(item);
  });

  const remaining = tasks.filter((task) => !task.done).length;
  taskCount.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
  totalCount.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;
  emptyMessage.hidden = visibleTasks.length !== 0;
}

// One click listener handles checkbox changes and delete buttons.
taskList.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control || !taskList.contains(control)) return;

  const id = Number(control.dataset.id);
  const action = control.dataset.action;

  if (action === "toggle") {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, done: control.checked } : task
    );
  } else if (action === "delete") {
    tasks = tasks.filter((task) => task.id !== id);
  }

  saveTasks();
  renderTasks();
});

// Filter the list without changing the saved tasks.
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle("active", selected);
      filterButton.setAttribute("aria-pressed", String(selected));
    });

    renderTasks();
  });
});

// Remove every completed task.
clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  renderTasks();
});

// Initial page render.
renderTasks();