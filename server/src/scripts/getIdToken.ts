/**
 * Development tool only: fetches a Firebase ID token via email/password sign-in
 * using FIREBASE_WEB_API_KEY so local API endpoints can be tested with curl.
 * Do not use in production workflows.
 */
import { env } from '../config/env.js';

interface SignInResponse {
  idToken?: string;
  error?: {
    message?: string;
  };
}

async function main(): Promise<void> {
  const [, , email, password] = process.argv;

  if (!email || !password) {
    console.error('Usage: npm run token -- <email> <password>');
    process.exit(1);
  }

  if (!env.FIREBASE_WEB_API_KEY) {
    console.error('FIREBASE_WEB_API_KEY is required in server/.env to mint a dev token.');
    process.exit(1);
  }

  const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(
    env.FIREBASE_WEB_API_KEY
  )}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      password,
      returnSecureToken: true,
    }),
  });

  const data = (await response.json()) as SignInResponse;

  if (!response.ok || !data.idToken) {
    console.error(
      `Failed to obtain ID token: ${data.error?.message ?? `HTTP ${response.status}`}`
    );
    process.exit(1);
  }

  console.log(data.idToken);
}

main().catch((err: unknown) => {
  console.error('Token helper error:', err);
  process.exit(1);
});
