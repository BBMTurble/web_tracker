import axios from "axios";

const baseURL = window.location.protocol + "//" + window.location.hostname + ":5000";

// отключение проверки SSL для самоподписанных сертификатов
const httpsAgent = window.location.hostname === "localhost" ? { rejectUnauthorized: false } : undefined;

const API = axios.create({
  baseURL: baseURL,
  httpsAgent: httpsAgent,
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/";
    }
    return Promise.reject(err);
  }
);

export { API, baseURL };