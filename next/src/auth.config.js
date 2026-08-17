// src/auth.config.js
export const authConfig = {
  providers: [],
  pages: {
    signIn: "/",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");

      if (isOnDashboard) {
        if (isLoggedIn) return true;
        return false;
      }
      return true;
    },
    // Oturum verisine ID bilgisini güvenle enjekte ediyoruz:
    async jwt({ token, profile, account }) {
      if (profile?.sub) {
        token.googleId = profile.sub;
      }
      return token;
    },
    async session({ session, token }) {
      if (token?.googleId) {
        session.user.googleId = token.googleId;
        session.user.id = token.googleId;
      }
      return session;
    },
  },
};