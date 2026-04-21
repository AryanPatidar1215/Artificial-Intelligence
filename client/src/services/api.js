import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000",
  timeout: 180000, // 180 seconds for model loading & training
});

// Add request interceptor for debugging
API.interceptors.request.use(
  (config) => {
    console.log(`[API] ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error("[API] Request error:", error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging  
API.interceptors.response.use(
  (response) => {
    console.log(`[API] Response:`, response.status, response.data);
    return response;
  },
  (error) => {
    console.error("[API] Response error:", error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

export default API;

// export default API;

