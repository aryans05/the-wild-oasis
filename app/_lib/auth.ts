import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { getGuest, createGuest } from "./data-service";

const authConfig = {
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
  ],
  callbacks: {
    async session({ session, token }: any) {
      if (session.user) {
        session.user.id = token.sub; // Google ID
        session.user.guestId = token.guestId ?? null; // attach guestId if exists
      }
      return session;
    },

    authorized({ auth }: any) {
      return !!auth?.user;
    },

    async signIn({ user }) {
      try {
        const existingGuest = await getGuest(user.email!);
        if (!existingGuest) {
          await createGuest({
            email: user.email!,
            fullName: user.name,
          });
        }
        return true;
      } catch {
        return false;
      }
    },
  },
  pages: {
    signIn: "/login",
  },
};

export const {
  auth,
  signIn,
  signOut,
  handlers: { GET, POST },
} = NextAuth(authConfig);
