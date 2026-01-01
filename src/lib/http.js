import fetch from "node-fetch";
import { AppError } from "./errors.js";

export const http = {
  async request(method, url, { headers = {}, body = null, timeoutMs = 15000 } = {}) {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const options = {
        method,
        headers,
        signal: controller.signal,
      };

      // Agar body hai to JSON stringify karke bhejo
      if (body) {
        options.body = typeof body === "string" ? body : JSON.stringify(body);
        // Default content-type agar user ne nahi diya
        if (!headers["Content-Type"]) {
          options.headers["Content-Type"] = "application/json";
        }
      }

      const resp = await fetch(url, options);

      if (!resp.ok) {
        const text = await resp.text().catch(() => "");
        throw new AppError(
          `HTTP ${resp.status}: ${resp.statusText}`,
          resp.status,
          "HTTP_ERROR",
          { url, body: text }
        );
      }

      // Agar response JSON hai to parse karo, warna text return karo
      const contentType = resp.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await resp.json();
      }
      return await resp.text();
    } finally {
      clearTimeout(t);
    }
  },

  // Convenience wrappers
  async get(url, opts = {}) {
    return this.request("GET", url, opts);
  },

  async post(url, opts = {}) {
    return this.request("POST", url, opts);
  },

  async put(url, opts = {}) {
    return this.request("PUT", url, opts);
  },

  async del(url, opts = {}) {
    return this.request("DELETE", url, opts);
  }
};
