/** Base response from backend. */
export interface ApiResponse<T> {
  message: string;
  data: T;
}

/** Common error body shape from the backend. Adjust to match the actual API contract. */
export interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
  /** Extra payload some error responses carry (e.g. the 409 session conflict). Narrow before use. */
  data?: unknown;
}
