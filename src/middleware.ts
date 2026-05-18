import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { config, proxy as proxyFn } from "@/proxy";

export async function middleware(request: NextRequest) {
  // First, run the Supabase cookie refresh proxy
  const proxyResponse = await proxyFn(request);

  // Then apply route protection rules
  const { pathname } = request.nextUrl;

  // Check if user is authenticated
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return proxyResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll() {
        // Handled by proxyFn already
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Auth pages: redirect authenticated users away from login
  const authPages = ["/login", "/registro", "/recuperar", "/reset-password"];
  if (user && authPages.includes(pathname)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Protected pages: redirect unauthenticated users to login
  const protectedPages = ["/nueva-receta", "/perfil"];
  if (!user && protectedPages.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return proxyResponse;
}

export { config };
