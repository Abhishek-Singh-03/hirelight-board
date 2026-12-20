export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://hirelight-api.onrender.com";

export class ApiHttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface FetchRetryOptions {
  signal?: AbortSignal;
  maxRetries?: number;
  delaysMs?: number[];
  onRetry?: (attempt: number) => void;
}

/**
 * Fetches JSON with exponential backoff for Render free-tier cold starts (502/503/CORS).
 * Immediately rejects on 4xx client errors (except 429) or AbortError.
 */
export async function fetchJsonWithRetry<T>(
  url: string,
  options: FetchRetryOptions = {}
): Promise<T> {
  const delays = options.delaysMs ?? [2500, 4500, 7000, 9000];
  const maxRetries = options.maxRetries ?? delays.length;

  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { signal: options.signal });
      if (response.ok) {
        return (await response.json()) as T;
      }

      const retryableStatus = response.status >= 500 || response.status === 429;
      if (!retryableStatus || attempt >= maxRetries) {
        throw new ApiHttpError(response.status, `HTTP ${response.status}`);
      }
    } catch (err) {
      if ((err as Error)?.name === "AbortError" || options.signal?.aborted) {
        throw err;
      }
      if (err instanceof ApiHttpError && err.status < 500 && err.status !== 429) {
        throw err;
      }
      if (attempt >= maxRetries) {
        throw err;
      }
    }

    options.onRetry?.(attempt + 1);
    const delay = delays[Math.min(attempt, delays.length - 1)];
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => {
        options.signal?.removeEventListener("abort", onAbort);
        resolve();
      }, delay);
      const onAbort = () => {
        window.clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      };
      options.signal?.addEventListener("abort", onAbort, { once: true });
    });
  }
}
