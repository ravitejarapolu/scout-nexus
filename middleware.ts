import { authkit } from '@workos-inc/authkit-nextjs';
import { NextResponse, NextRequest } from 'next/server';

export default async function middleware(request: NextRequest) {
  // Perform logic before or after AuthKit

  // Auth object contains the session, response headers and an authorization
  // URL in the case that the session isn't valid. This method will automatically
  // handle setting the cookie and refreshing the session
  const { session, headers, authorizationUrl } = await authkit(request, {
    debug: true,
  });

  // Define protected routes - customize as needed
  const protectedPaths = ['/', '/settings', '/purchase-orders', '/invoices', '/analytics', '/batches', '/marketplace', '/organization'];
  const isProtectedPath = protectedPaths.some(path => 
    path === '/' ? request.nextUrl.pathname === '/' : request.nextUrl.pathname.startsWith(path)
  );

  // Control of what to do when there's no session on a protected route
  // is left to the developer
  if (isProtectedPath && !session?.user) {
    console.log('No session on protected path');
    return NextResponse.redirect(authorizationUrl || '/login');
  }

  // Special role-based protection for organization management
  // Note: We now rely on server-side API route for proper role checking
  // The middleware just ensures basic authentication
  if (request.nextUrl.pathname.startsWith('/organization') && session?.user) {
    // Allow access - the actual role checking is done server-side in the API routes
    // and client-side in the components using the /api/auth/user-roles endpoint
    console.log('Organization route accessed - role checking delegated to server-side API');
  }

  // Headers from the authkit response need to be included in every non-redirect
  // response to ensure that `withAuth` works as expected
  return NextResponse.next({
    headers: headers,
  });
}

// Match against pages that require authentication
// Leave this out if you want authentication on every page in your application
export const config = { 
  matcher: [
    '/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)',
  ]
}; 