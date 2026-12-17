import axios from "axios";

const PRODUCTION_API_BASE_URL = "https://genaiproject-backend-deploy.onrender.com";

// In development an empty base URL lets the Vite proxy forward /api to the local backend.
// Production builds are served by a static host that has no /api routes, so they must target the backend origin.
const baseURL =
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.PROD ? PRODUCTION_API_BASE_URL : "");

const api = axios.create({
    baseURL,
    withCredentials: true,
    timeout: 120000,
});

export default api;
