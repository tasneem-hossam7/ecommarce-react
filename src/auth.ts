import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { loginSchema } from "@/schemas/login.schema";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },

      async authorize(credentials) {
        const validated = loginSchema.safeParse(credentials);

        if (!validated.success) return null;

        const response = await fetch(
          "https://ecommerce.routemisr.com/api/v1/auth/signin",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(validated.data),
            cache: "no-store",
            signal: AbortSignal.timeout(10_000),
          }
        );

        const data = await response.json();

        const tokenFieldPresent =
          data !== null &&
          typeof data === "object" &&
          "token" in data;

        console.info("[auth diagnostic] login API", {
          loginApiSucceeded: response.ok,
          tokenFieldPresent,
          accessTokenType: typeof data?.token,
        });

        if (!response.ok || !data.token) return null;

        return {
          id: data.user?._id ?? data.user?.id ?? validated.data.email,
          name: data.user?.name,
          email: data.user?.email,
          phone: typeof data.user?.phone === "string" ? data.user.phone : undefined,
          accessToken: data.token,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
  },

  callbacks: {
    async jwt({ token, user }) {
      const incomingUserAccessToken = user
        ? (user as typeof user & { accessToken?: string }).accessToken
        : undefined;
      const storedJwtAccessToken = token.accessToken;

      console.info("[auth diagnostic] JWT callback", {
        userProvided: Boolean(user),
        incomingUserAccessTokenPresent:
          incomingUserAccessToken !== undefined,
        incomingUserAccessTokenType: typeof incomingUserAccessToken,
        storedJwtAccessTokenPresent: storedJwtAccessToken !== undefined,
        storedJwtAccessTokenType: typeof storedJwtAccessToken,
      });

      if (user) {
        const authenticatedUser = user as typeof user & {
          accessToken?: string;
          phone?: string;
        };
        if (typeof authenticatedUser.accessToken === "string") {
          token.accessToken = authenticatedUser.accessToken;
        }
        if (typeof authenticatedUser.phone === "string") {
          token.phone = authenticatedUser.phone;
        }
      }

      return token;
    },
    async session({ session, token }) {
      console.info("[auth diagnostic] session callback", {
        tokenAccessTokenPresent: token.accessToken !== undefined,
        tokenAccessTokenType: typeof token.accessToken,
      });

      if (session.user) {
      if (typeof token.sub === "string") {
        session.user.id = token.sub;
      }
      if (typeof token.phone === "string") {
        session.user.phone = token.phone;
      }
      if (typeof token.accessToken === "string") {
        session.user.accessToken = token.accessToken;
      }
      }
      return session;
    },
  },
});