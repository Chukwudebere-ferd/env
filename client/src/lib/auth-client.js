import { createAuthClient } from 'better-auth/react';
import { emailOTPClient } from 'better-auth/client/plugins';

import { API_BASE as baseURL } from './base.js';

export const authClient = createAuthClient({
  baseURL,
  fetchOptions: { credentials: 'include' },
  plugins: [emailOTPClient()],
});

export const { useSession, signOut } = authClient;
