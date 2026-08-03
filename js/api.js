/**
 * API
 * A thin fetch wrapper around the Spring Boot backend.
 * - Automatically attaches the JWT (Authorization: Bearer <token>) when present.
 * - Automatically sets/parses JSON.
 * - Throws an Error with a readable message on non-2xx responses, so callers
 *   can just try/catch and show it via Utils.toast().
 */
const Api = (() => {
  const BASE = window.APP_CONFIG.API_BASE_URL;

  async function request(path, { method = "GET", body, auth = true, query } = {}) {
    const url = BASE + path + (query ? `?${Utils.qs(query)}` : "");
    const headers = { "Content-Type": "application/json" };

    if (auth) {
      const token = Auth.getToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;
    }

    let res;
    try {
      res = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
    } catch (networkErr) {
      throw new Error("Could not reach the server. Is the backend running at " + BASE + "?");
    }

    // Session expired / not authorized — send the user back to sign in.
    if (res.status === 401) {
      Auth.logout({ silent: true });
      throw new Error("Your session has expired. Please sign in again.");
    }

    let data = null;
    const text = await res.text();
    if (text) {
      try { data = JSON.parse(text); } catch (e) { data = text; }
    }

    if (!res.ok) {
      const message = (data && (data.message || data.error)) || `Request failed (${res.status})`;
      throw new Error(message);
    }

    return data;
  }

  return {
    get:    (path, opts = {}) => request(path, { ...opts, method: "GET" }),
    post:   (path, body, opts = {}) => request(path, { ...opts, method: "POST", body }),
    put:    (path, body, opts = {}) => request(path, { ...opts, method: "PUT", body }),
    patch:  (path, body, opts = {}) => request(path, { ...opts, method: "PATCH", body }),
    del:    (path, opts = {}) => request(path, { ...opts, method: "DELETE" }),

    
    // ---- Domain-specific calls, mapped 1:1 to the backend controllers ----
    user: {
      login: (email, password) => request("/user/login", { method: "POST", body: { email, password }, auth: false }),
      signup: (payload) => request("/user/signup", { method: "POST", body: payload, auth: false })
    },
    dashboard: () => request("/dashboard"),
    hotel: {
      list: () => request("/hotel", { auth: false }),
      search: (payload) => request("/hotel/search", { method: "POST", body: payload, auth: false }),
      create: (payload) => request("/hotel", { method: "POST", body: payload }),
      update: (id, payload) => request(`/hotel/${id}`, { method: "PUT", body: payload }),
      remove: (id) => request(`/hotel/${id}`, { method: "DELETE" })
    },
    room: {
      byHotel: (hotelId, query) => request(`/room/hotel/${hotelId}`, { query, auth: false }),
      list: () => request("/room"),
      create: (payload) => request("/room", { method: "POST", body: payload }),
      update: (id, payload) => request(`/room/${id}`, { method: "PUT", body: payload }),
      remove: (id) => request(`/room/${id}`, { method: "DELETE" })
    },
    booking: {
      create: (payload) => request("/booking", { method: "POST", body: payload }),
      mine: () => request("/booking"),
      get: (id) => request(`/booking/${id}`),
      cancel: (id) => request(`/booking/${id}/cancel`, { method: "PATCH" }),
      pending: () => request("/booking/admin/pending"),
      approve: (id) => request(`/booking/admin/${id}/approve`, { method: "PATCH" }),
      reject: (id) => request(`/booking/admin/${id}/reject`, { method: "PATCH" })
    },
    payment: {
      pay: (payload) => request("/payment", { method: "POST", body: payload }),
      history: () => request("/payment")
    }
  };
})();
