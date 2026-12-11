
const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "https://nexora-backend-indol.vercel.app/api"
).replace(/\/+$/, "");

async function apiRequest(endpoint, options = {}) {
  const token =
    localStorage.getItem("nexora-token") ||
    sessionStorage.getItem("nexora-token");

  if (!token) {
    throw new Error("Session expired. Please login again.");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

// PROJECT API
export const getProjects = async () => {
  const data = await apiRequest("/projects?limit=50");
  return data.projects || [];
};

export const createProject = async (project) => {
  const data = await apiRequest("/projects", {
    method: "POST",
    body: JSON.stringify(project),
  });
  return data.project;
};

export const updateProject = async (id, updates) => {
  const data = await apiRequest(`/projects/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
  return data.project;
};

export const deleteProject = (id) =>
  apiRequest(`/projects/${id}`, { method: "DELETE" });

// TASK API
export const getTasks = async () => {
  const data = await apiRequest("/tasks?limit=50");
  return data.tasks || [];
};

export const createTask = async (task) => {
  const data = await apiRequest("/tasks", {
    method: "POST",
    body: JSON.stringify(task),
  });
  return data.task;
};

export const updateTask = async (id, updates) => {
  const data = await apiRequest(`/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
  return data.task;
};

export const deleteTask = (id) =>
  apiRequest(`/tasks/${id}`, { method: "DELETE" });
