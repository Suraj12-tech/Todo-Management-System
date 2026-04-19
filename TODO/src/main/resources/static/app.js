const API_BASE = window.location.port === "8080"
  ? window.location.origin
  : "http://localhost:8080";

const API_ENDPOINTS = {
  list: `${API_BASE}/todos/all`,
  create: `${API_BASE}/todos`,
  mark: `${API_BASE}/todos/mark`,
  remove: `${API_BASE}/todos/`,
  removeAll: `${API_BASE}/todos/delete-all`
};

const LOADING_MARKUP = `
  <div class="loading-state">
    <div class="spinner"></div>
    <p>Loading todos...</p>
  </div>
`;

let todos = [];
let currentFilter = "all";
let pendingModalAction = null;

document.addEventListener("DOMContentLoaded", () => {
  fetchTodos();

  const input = document.getElementById("todo-input");
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      createTodo();
    }
  });
});

async function request(url, options = {}) {
  const config = { cache: "no-store", ...options };
  const headers = new Headers(config.headers || {});

  if (config.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...config,
    headers
  });

  if (!response.ok) {
    const message = (await response.text()) || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

async function fetchTodos() {
  showLoading(true);

  try {
    const data = await request(API_ENDPOINTS.list);
    todos = Array.isArray(data) ? data.sort(compareTodos) : [];
    renderTodos();
  } catch (error) {
    showLoading(false);
    showToast("Could not load todos from the backend.", "error");
    document.getElementById("todo-list").innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">&#9888;</div>
        <p class="empty-title">Server not reachable</p>
        <p class="empty-sub">Make sure the Spring Boot app is running on port 8080.</p>
      </div>
    `;
  }
}

async function createTodo() {
  const input = document.getElementById("todo-input");
  const description = input.value.trim();
  const errorElement = document.getElementById("create-error");
  const addButton = document.getElementById("add-btn");

  errorElement.classList.add("hidden");

  if (!description) {
    errorElement.textContent = "Please enter a description.";
    errorElement.classList.remove("hidden");
    input.focus();
    return;
  }

  addButton.disabled = true;
  addButton.textContent = "Adding...";

  try {
    await request(API_ENDPOINTS.create, {
      method: "POST",
      body: JSON.stringify({ description, status: "false" })
    });

    input.value = "";
    showToast("Todo added.", "success");
    await fetchTodos();
  } catch (error) {
    const message = normalizeErrorMessage(error, "Failed to create todo.");
    errorElement.textContent = message;
    errorElement.classList.remove("hidden");
    showToast(message, "error");
  } finally {
    addButton.disabled = false;
    addButton.textContent = "Add";
  }
}

async function markDone(id) {
  try {
    await request(API_ENDPOINTS.mark, {
      method: "PUT",
      body: JSON.stringify({ id })
    });

    showToast("Marked as done.", "success");
    await fetchTodos();
  } catch (error) {
    showToast(normalizeErrorMessage(error, "Could not update todo."), "error");
  }
}

async function deleteTodo(id) {
  try {
    await request(API_ENDPOINTS.remove, {
      method: "DELETE",
      body: JSON.stringify({ id })
    });

    showToast("Deleted.", "success");
    await fetchTodos();
  } catch (error) {
    showToast(normalizeErrorMessage(error, "Could not delete todo."), "error");
  }
}

async function deleteAll() {
  try {
    await request(API_ENDPOINTS.removeAll, { method: "DELETE" });
    showToast("All todos deleted.", "success");
    await fetchTodos();
  } catch (error) {
    showToast(normalizeErrorMessage(error, "Could not delete todos."), "error");
  }
}

function renderTodos() {
  showLoading(false);

  const filteredTodos = getFilteredTodos();
  const list = document.getElementById("todo-list");
  const emptyState = document.getElementById("empty-state");

  updateStats();

  if (filteredTodos.length === 0) {
    list.innerHTML = "";
    document.querySelector(".empty-title").textContent = getEmptyTitle();
    document.querySelector(".empty-sub").textContent = getEmptySubtitle();
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  list.innerHTML = filteredTodos
    .map((todo) => {
      const safeId = escapeAttribute(todo.id);
      return `
        <div class="todo-item ${todo.status ? "done" : ""}" id="todo-${safeId}">
          <button
            type="button"
            class="todo-check ${todo.status ? "checked" : ""}"
            title="${todo.status ? "Already done" : "Mark as done"}"
            ${todo.status ? "disabled" : `onclick="markDone('${safeId}')"`}
          ></button>
          <div class="todo-body">
            <div class="todo-desc">${escapeHtml(todo.description)}</div>
            <div class="todo-meta">
              <span class="todo-time">${formatDate(todo.creationAt)}</span>
              <span class="badge ${todo.status ? "done" : "pending"}">
                ${todo.status ? "Done" : "Pending"}
              </span>
            </div>
          </div>
          <div class="todo-actions">
            <button type="button" class="icon-btn" title="Delete" onclick="confirmDelete('${safeId}')">Del</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function getFilteredTodos() {
  if (currentFilter === "done") {
    return todos.filter((todo) => todo.status === true);
  }

  if (currentFilter === "pending") {
    return todos.filter((todo) => todo.status === false);
  }

  return todos;
}

function updateStats() {
  const total = todos.length;
  const done = todos.filter((todo) => todo.status === true).length;
  const pending = total - done;

  document.getElementById("stat-total").textContent = `${total} total`;
  document.getElementById("stat-done").textContent = `${done} done`;
  document.getElementById("stat-pending").textContent = `${pending} pending`;
}

function setFilter(filter) {
  currentFilter = filter;

  document.querySelectorAll(".filter-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === filter);
  });

  renderTodos();
}

function confirmDelete(id) {
  pendingModalAction = async () => {
    await deleteTodo(id);
  };

  document.getElementById("modal-title").textContent = "Delete this todo?";
  document.getElementById("modal-body").textContent = "This action cannot be undone.";
  document.getElementById("modal-overlay").classList.remove("hidden");
}

function confirmDeleteAll() {
  if (todos.length === 0) {
    showToast("No todos to delete.", "error");
    return;
  }

  pendingModalAction = async () => {
    await deleteAll();
  };

  document.getElementById("modal-title").textContent = "Delete all todos?";
  document.getElementById("modal-body").textContent = `This will permanently delete all ${todos.length} todos.`;
  document.getElementById("modal-overlay").classList.remove("hidden");
}

async function confirmModalAction() {
  const action = pendingModalAction;
  closeModal();

  if (action) {
    await action();
  }
}

function closeModal() {
  pendingModalAction = null;
  document.getElementById("modal-overlay").classList.add("hidden");
}

function showLoading(show) {
  const todoList = document.getElementById("todo-list");
  const emptyState = document.getElementById("empty-state");

  if (show) {
    todoList.innerHTML = LOADING_MARKUP;
    emptyState.classList.add("hidden");
    return;
  }
}

let toastTimer;

function showToast(message, type = "") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `toast ${type}`;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.className = "toast hidden";
  }, 2800);
}

function formatDate(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function normalizeErrorMessage(error, fallback) {
  if (!error || !error.message) {
    return fallback;
  }

  if (error.message.includes("Failed to fetch")) {
    return "Backend not reachable on http://localhost:8080.";
  }

  return error.message;
}

function escapeHtml(value) {
  if (!value) {
    return "";
  }

  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttribute(value) {
  return String(value).replace(/'/g, "\\'");
}

function compareTodos(left, right) {
  const leftTime = Date.parse(left.creationAt || 0);
  const rightTime = Date.parse(right.creationAt || 0);
  return rightTime - leftTime;
}

function getEmptyTitle() {
  if (currentFilter === "done") {
    return "No completed todos";
  }

  if (currentFilter === "pending") {
    return "No pending todos";
  }

  return "No todos here";
}

function getEmptySubtitle() {
  if (currentFilter === "done") {
    return "Complete a task and it will appear here.";
  }

  if (currentFilter === "pending") {
    return "Everything is finished right now.";
  }

  return "Add one above to get started.";
}
