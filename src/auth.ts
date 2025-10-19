// auth.ts (en la raíz del proyecto)
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import Google from "next-auth/providers/google"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import { verifyPassword } from "@/lib/password"
import type { NextAuthConfig } from "next-auth"

export const authConfig = {
  adapter: PrismaAdapter(prisma),
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
      allowDangerousEmailAccountLinking: true, // Permite vincular cuentas con mismo email
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email y contraseña son requeridos")
        }

        // Buscar usuario en la base de datos
        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email as string
          }
        })

        if (!user || !user.password) {
          throw new Error("Credenciales inválidas")
        }

        // Verificar la contraseña
        const isPasswordValid = await verifyPassword(
          credentials.password as string,
          user.password
        )

        if (!isPasswordValid) {
          throw new Error("Credenciales inválidas")
        }

        // Retornar usuario sin la contraseña
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image
        }
      }
    })
  ],
  pages: {
    signIn: "/login",
    signOut: "/",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Agregar información adicional al token JWT
      if (user) {
        token.id = user.id
       // token.role = user.role
      }

      // Si hay actualización de sesión, refrescar el token
      if (trigger === "update" && session) {
        token = { ...token, ...session.user }
      }

      return token
    },
    async session({ session, token }) {
      // Agregar información del token a la sesión
      if (session.user) {
        session.user.id = token.id as string
        //session.user.role = token.role as string
      }
      return session
    },
    async signIn({ user, account, profile }) {
      // Para OAuth providers (Google), verificar/crear usuario
      if (account?.provider === "google") {
        // El adapter de Prisma maneja la creación automáticamente
        return true
      }

      // Para credentials, el usuario ya fue validado en authorize
      return true
    }
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 días
  },
  secret: process.env.AUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
} satisfies NextAuthConfig

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig)