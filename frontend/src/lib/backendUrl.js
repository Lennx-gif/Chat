const defaultProductionBackend = "https://botmaster-p4nr.onrender.com";
const configuredBackend = import.meta.env.VITE_BACKEND_URL || defaultProductionBackend;

export const BACKEND_URL = (
  import.meta.env.MODE === "development" ? "http://localhost:5000" : configuredBackend
).replace(/\/+$/, "");
