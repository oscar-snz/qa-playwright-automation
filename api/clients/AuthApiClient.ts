import { APIRequestContext } from '@playwright/test';
import { BaseApiClient, ApiResult } from './BaseApiClient';

// ─── Request / Response types ─────────────────────────────────────────────────

export interface SignupPayload {
  username: string;
  password: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

/**
 * Shape returned by the API on success.
 * - Signup success : plain empty string  → ""
 * - Login success  : plain token string  → "Auth_token: <base64>"
 */
export type SuccessStringBody = string;

/**
 * Shape returned by the API on failure (always HTTP 200 with an errorMessage).
 */
export interface ErrorBody {
  errorMessage: string;
}

/** Union of all possible response bodies for signup / login. */
export type AuthResponseBody = SuccessStringBody | ErrorBody;

/**
 * AuthApiClient — encapsulates the Demoblaze authentication endpoints.
 *
 * Endpoints:
 *   POST /signup  → register a new user
 *   POST /login   → authenticate an existing user
 *
 * Note: the API always returns HTTP 200, even for business-logic errors.
 * Success vs error is signalled via the response body shape:
 *   - Success  : body is a plain string ("" for signup, "Auth_token:…" for login)
 *   - Error    : body is an object `{ errorMessage: "..." }`
 */
export class AuthApiClient extends BaseApiClient {
  protected readonly baseUrl = 'https://api.demoblaze.com';

  constructor(request: APIRequestContext) {
    super(request);
  }

  // ─── Endpoints ───────────────────────────────────────────────────────────────

  /**
   * Register a new user.
   *
   * Success response body : `""` (empty string)
   * Duplicate user body   : `{ errorMessage: "This user already exist." }`
   */
  async signup(payload: SignupPayload): Promise<ApiResult<AuthResponseBody>> {
    return this.post<AuthResponseBody>('/signup', payload);
  }

  /**
   * Authenticate an existing user.
   *
   * Success response body   : `"Auth_token: <base64>"`
   * Wrong password body     : `{ errorMessage: "Wrong password." }`
   * Non-existent user body  : `{ errorMessage: "User does not exist." }`
   */
  async login(payload: LoginPayload): Promise<ApiResult<AuthResponseBody>> {
    return this.post<AuthResponseBody>('/login', payload);
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  /**
   * Type-guard: returns true when the response body is an error object.
   */
  static isError(body: AuthResponseBody): body is ErrorBody {
    return typeof body === 'object' && body !== null && 'errorMessage' in body;
  }

  /**
   * Extract the token string from a successful login body.
   * Returns null when the body is not a login success response.
   */
  static extractToken(body: AuthResponseBody): string | null {
    if (typeof body === 'string' && body.startsWith('Auth_token:')) {
      return body.replace('Auth_token:', '').trim();
    }
    return null;
  }
}
