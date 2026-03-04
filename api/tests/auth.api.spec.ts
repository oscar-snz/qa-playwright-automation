import { test, expect } from '@playwright/test';
import { AuthApiClient } from '../clients/AuthApiClient';

/**
 * API Test Suite — Demoblaze Authentication
 *
 * Base URL : https://api.demoblaze.com
 * Endpoints: POST /signup  |  POST /login
 *
 * Scenarios:
 *   1. Signup   — create a new user successfully
 *   2. Signup   — attempt to register a user that already exists
 *   3. Login    — correct username and password
 *   4. Login    — incorrect password (user exists but wrong credentials)
 *
 * Note: the API always returns HTTP 200 regardless of outcome.
 *       Success vs error is determined by the response body shape.
 */

/**
 * Generate a unique username so each test run creates a fresh account
 * and "existing user" tests are reliably reproducible.
 */
const uniqueUser = (): string => `qauser_${Date.now()}`;

test.describe('Demoblaze API — Authentication', () => {
  let auth: AuthApiClient;

  test.beforeEach(async ({ request }) => {
    auth = new AuthApiClient(request);
  });

  // ─── /signup ────────────────────────────────────────────────────────────────

  test.describe('POST /signup', () => {

    test('should register a new user and return an empty success body', async () => {
      const payload = { username: uniqueUser(), password: 'Test1234!' };

      const result = await auth.signup(payload);

      // Input captured
      console.log('INPUT  :', JSON.stringify(payload));
      // Output captured
      console.log('OUTPUT :', JSON.stringify({ status: result.status, body: result.body }));

      expect(result.status).toBe(200);
      expect(result.ok).toBe(true);
      // Signup success → the API returns an empty string body
      expect(result.body).toBe('');
      expect(AuthApiClient.isError(result.body)).toBe(false);
    });

    test('should return an error when registering an already existing user', async () => {
      const payload = { username: uniqueUser(), password: 'Test1234!' };

      // First signup — creates the user
      await auth.signup(payload);

      // Second signup — same credentials, should fail
      const result = await auth.signup(payload);

      console.log('INPUT  :', JSON.stringify(payload));
      console.log('OUTPUT :', JSON.stringify({ status: result.status, body: result.body }));

      expect(result.status).toBe(200);
      expect(result.ok).toBe(true);
      // Error body expected
      expect(AuthApiClient.isError(result.body)).toBe(true);
      if (AuthApiClient.isError(result.body)) {
        expect(result.body.errorMessage).toBe('This user already exist.');
      }
    });

  });

  // ─── /login ─────────────────────────────────────────────────────────────────

  test.describe('POST /login', () => {

    test('should return an Auth_token for valid credentials', async () => {
      // Create a fresh user so credentials are guaranteed correct
      const payload = { username: uniqueUser(), password: 'ValidPass99!' };
      await auth.signup(payload);

      const result = await auth.login(payload);

      console.log('INPUT  :', JSON.stringify(payload));
      console.log('OUTPUT :', JSON.stringify({ status: result.status, body: result.body }));

      expect(result.status).toBe(200);
      expect(result.ok).toBe(true);
      // Login success → plain string starting with "Auth_token:"
      expect(typeof result.body).toBe('string');
      expect(result.body as string).toMatch(/^Auth_token:/);
      // Token extraction helper should return a non-empty string
      const token = AuthApiClient.extractToken(result.body);
      expect(token).not.toBeNull();
      expect(token!.length).toBeGreaterThan(0);
    });

    test('should return an error for incorrect password', async () => {
      // Create the user first so we know it exists
      const username = uniqueUser();
      await auth.signup({ username, password: 'CorrectPass1!' });

      // Attempt login with the wrong password
      const payload = { username, password: 'WrongPassword!' };
      const result = await auth.login(payload);

      console.log('INPUT  :', JSON.stringify(payload));
      console.log('OUTPUT :', JSON.stringify({ status: result.status, body: result.body }));

      expect(result.status).toBe(200);
      expect(result.ok).toBe(true);
      expect(AuthApiClient.isError(result.body)).toBe(true);
      if (AuthApiClient.isError(result.body)) {
        expect(result.body.errorMessage).toBe('Wrong password.');
      }
    });

  });

});
