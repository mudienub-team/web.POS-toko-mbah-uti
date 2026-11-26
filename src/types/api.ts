/** Common error body shape from the backend. Adjust to match the actual API contract. */
export interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}
