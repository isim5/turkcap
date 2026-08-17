// src/middleware.js
import NextAuth from "next-auth";
import {authConfig} from "./auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  const isDashboardRoute = nextUrl.pathname.startsWith("/dashboard");

  // Oturum açmamış kullanıcı dashboard'a erişmeye çalışırsa ana sayfaya yönlendir
  if (isDashboardRoute && !isLoggedIn) {
    return Response.redirect(new URL("/", nextUrl));
  }
});

export const config = {
  // api, statik dosyalar ve tüm uzantılı dosyaları (.png, .svg, .ico vb.) hariç tutar
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};