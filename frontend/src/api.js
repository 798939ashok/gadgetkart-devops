const BASE = "/api";

export const auth = {
  getToken: () => localStorage.getItem("gk_token"),
  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem("gk_user"));
    } catch {
      return null;
    }
  },
  save: (token, user) => {
    localStorage.setItem("gk_token", token);
    localStorage.setItem("gk_user", JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem("gk_token");
    localStorage.removeItem("gk_user");
  },
};

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = auth.getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }

  if (res.status === 401 && token) {
    auth.clear();
    window.location.href = "/login";
  }
  if (!res.ok) {
    throw new Error((data && data.error) || "Something went wrong");
  }
  return data;
}

export const api = {
  signup: (body) => request("/signup", { method: "POST", body: JSON.stringify(body) }),
  login: (body) => request("/login", { method: "POST", body: JSON.stringify(body) }),
  gadgets: () => request("/gadgets"),
  addToCart: (gadget_id) =>
    request("/cart", { method: "POST", body: JSON.stringify({ gadget_id }) }),
  getCart: (userId) => request(`/cart/${userId}`),
  removeFromCart: (id) => request(`/cart/${id}`, { method: "DELETE" }),
};
