import { getSignInUrl } from '@workos-inc/authkit-nextjs';
import { redirect } from 'next/navigation';

export const GET = async () => {
  // Use environment-specific redirect URI if provided
  const redirectUri = process.env.WORKOS_REDIRECT_URI;
  
  const signInUrl = await getSignInUrl({
    redirectUri: redirectUri || undefined // Falls back to default if not specified
  });

  return redirect(signInUrl);
}; 