import { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * BaseApiClient — abstract base class for all API client classes.
 *
 * Mirrors the role of BasePage in the UI layer:
 *  - Encapsulates the raw APIRequestContext.
 *  - Provides typed, reusable HTTP helpers (get, post, put, delete).
 *  - Returns a normalised ApiResult so child clients stay concise.
 *
 * Design principles:
 *  - Encapsulation  : request context is protected, not public.
 *  - DRY            : response parsing logic lives here once.
 *  - Extensibility  : child classes call super() and define endpoint methods.
 */

/** Normalised result returned by every HTTP helper. */
export interface ApiResult<T = unknown> {
  status: number;
  body: T;
  /** Raw text body, useful when the API returns a plain string (not JSON). */
  text: string;
  ok: boolean;
}

export abstract class BaseApiClient {
  protected readonly request: APIRequestContext;
  protected abstract readonly baseUrl: string;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  // ─── HTTP helpers ────────────────────────────────────────────────────────────

  /**
   * Issue a POST request and return a normalised ApiResult.
   * Body is serialised as JSON automatically.
   */
  protected async post<T = unknown>(
    endpoint: string,
    payload: object,
  ): Promise<ApiResult<T>> {
    const response = await this.request.post(`${this.baseUrl}${endpoint}`, {
      data: payload,
      headers: { 'Content-Type': 'application/json' },
    });
    return this.parseResponse<T>(response);
  }

  /**
   * Issue a GET request and return a normalised ApiResult.
   */
  protected async get<T = unknown>(
    endpoint: string,
    params?: Record<string, string>,
  ): Promise<ApiResult<T>> {
    const response = await this.request.get(`${this.baseUrl}${endpoint}`, {
      params,
      headers: { 'Content-Type': 'application/json' },
    });
    return this.parseResponse<T>(response);
  }

  /**
   * Issue a PUT request and return a normalised ApiResult.
   */
  protected async put<T = unknown>(
    endpoint: string,
    payload: object,
  ): Promise<ApiResult<T>> {
    const response = await this.request.put(`${this.baseUrl}${endpoint}`, {
      data: payload,
      headers: { 'Content-Type': 'application/json' },
    });
    return this.parseResponse<T>(response);
  }

  /**
   * Issue a DELETE request and return a normalised ApiResult.
   */
  protected async delete<T = unknown>(
    endpoint: string,
  ): Promise<ApiResult<T>> {
    const response = await this.request.delete(`${this.baseUrl}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
    });
    return this.parseResponse<T>(response);
  }

  // ─── Response parsing ────────────────────────────────────────────────────────

  /**
   * Parse a Playwright APIResponse into a normalised ApiResult.
   *
   * Handles both JSON and plain-string responses gracefully:
   * demoblaze returns a plain string on signup success and on login success,
   * but a JSON object on errors.
   */
  private async parseResponse<T>(response: APIResponse): Promise<ApiResult<T>> {
    const text = await response.text();
    let body: T;

    try {
      body = JSON.parse(text) as T;
    } catch {
      // Plain string body (e.g. "" on signup success, "Auth_token: ..." on login)
      body = text as unknown as T;
    }

    return {
      status: response.status(),
      body,
      text,
      ok: response.ok(),
    };
  }
}
