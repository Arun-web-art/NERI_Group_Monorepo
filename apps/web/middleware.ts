import { createServerClient } from "@supabase/ssr";
import { isSubscriberRole } from "@neri/auth";
import { NextResponse, type NextRequest } from "next/server";

const protectedRoutes = ["/subscriber"];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  const isProtected = protectedRoutes.some((route) => request.nextUrl.pathname.startsWith(route));

  if (isProtected && !data.user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(redirectUrl);
  }

  if (isProtected && data.user) {
    const role = data.user.app_metadata?.role;
    if (!isSubscriberRole(role)) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/pricing";
      redirectUrl.searchParams.set("access", "subscriber_required");
      return NextResponse.redirect(redirectUrl);
    }
  }

  response.headers.set("x-neri-auth-checked", "true");
  response.headers.set("x-neri-auth-provider", "supabase");
  return response;
}

export const config = {
  matcher: ["/subscriber/:path*", "/auth/:path*"],
};
