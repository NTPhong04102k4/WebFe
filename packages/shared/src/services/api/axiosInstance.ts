/**
 * @deprecated Import from "@soldcars/shared/services/api" (or "@/services/api/index") directly.
 * This file used to hold a second, divergent Axios instance with its own
 * (weaker) refresh-token handling. It now just re-exports the single
 * canonical `apiClient` so every existing `import api from ".../axiosInstance"`
 * keeps working without touching each call site.
 */
export { default } from "./";
