const BASE = "/api";

export const DOCUMENTATION_PATH = "/docs/research-documentation.pdf";

export class ApiError extends Error {
  constructor(message, status, fields = null) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

async function request(path, options = {}) {
  const { headers, ...init } = options;
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...headers
    },
    ...init
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error || `Request failed: ${path}`, res.status, data.fields || null);
  }
  return data;
}

export const api = {
  // Authentication
  register: ({ name, email, password, confirmPassword, role }) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, confirmPassword, role })
    }),

  login: ({ email, password, rememberMe }) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, rememberMe })
    }),

  logout: () =>
    request("/auth/logout", {
      method: "POST"
    }),

  getMe: () => request("/auth/me"),

  getRunnerLanguages: (signal) => request("/runner/languages", { signal }),

  runAttempt: ({ language, version, code, stdin }, signal) => request("/runner/run", {
    method: "POST",
    body: JSON.stringify({ language, version, code, stdin }),
    signal
  }),

  listKnowledgeDocuments: () => request("/knowledge"),

  getKnowledgeDocument: (id) => request(`/knowledge/${id}`),

  uploadKnowledgeDocument: (file) => request("/knowledge", {
    method: "POST",
    headers: {
      "Content-Type": "application/octet-stream",
      "X-Document-Name": encodeURIComponent(file.name)
    },
    body: file
  }),

  updateKnowledgeDocument: (id, enabled) => request(`/knowledge/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ enabled })
  }),

  deleteKnowledgeDocument: (id) => request(`/knowledge/${id}`, { method: "DELETE" }),

  // Mentor & Analytics (studentId derived from verified JWT on server)
  analyze: (problemText, code, provider) =>
    request("/mentor/analyze", {
      method: "POST",
      body: JSON.stringify({ problemText, code, provider })
    }),

  getHint: (problemText, code, provider) =>
    request("/mentor/hint", {
      method: "POST",
      body: JSON.stringify({ problemText, code, provider })
    }),

  submitAttempt: (problemText, solved, giveUp = false) =>
    request("/mentor/submit", {
      method: "POST",
      body: JSON.stringify({ problemText, solved, giveUp })
    }),

  getProviders: () => request("/mentor/providers"),

  getDashboard: () => request("/analytics/dashboard"),

  getProblemMetrics: () => request("/analytics/problems"),

  getProblemMetricById: (id) => request(`/analytics/problems/${id}`)
};

export default api;
