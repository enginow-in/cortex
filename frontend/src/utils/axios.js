import axios from "axios";

const api =
axios.create({

 baseURL:
 import.meta.env.VITE_SERVER_URL,

 withCredentials:true

});

// Global interceptor to handle session expirations and 401 Unauthorized responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const isAuthPage = window.location.pathname.startsWith("/login") || window.location.pathname.startsWith("/auth");
      if (!isAuthPage) {
        // Clear all localized states and perform full page reload/redirect
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;