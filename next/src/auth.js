// src/auth.js
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks, // jwt ve session callback'lerini çeker
    async signIn({ profile }) {
      if (!profile?.sub) return false;
      const googleId = profile.sub;

      try {
        let user = await prisma.user.findUnique({
          where: { googleId: googleId },
        });

        if (!user) {
          await prisma.user.create({
            data: { googleId: googleId },
          });
        }
        return true;
      } catch (error) {
        console.error("Veritabanı signIn hatası:", error);
        return false;
      }
    },
  },
});