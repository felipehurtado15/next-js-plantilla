// app/actions/auth.ts
'use server'

import { signIn, signOut } from "@/auth"
import { AuthError } from "next-auth"

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResponse {
  success: boolean
  error?: string
  user?: {
    id: string
    email: string
    name: string
  }
}

export async function loginWithCredentials(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  try {
    const result = await signIn("credentials", {
      email: credentials.email,
      password: credentials.password,
      redirect: false,
    })

    // Si signIn no lanza error, el login fue exitoso
    return {
      success: true,
      user: {
        id: "1",
        email: credentials.email,
        name: "Usuario Demo"
      }
    }
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { success: false, error: "Credenciales inválidas" }
        case "CallbackRouteError":
          return { success: false, error: "Error de autenticación" }
        default:
          return { success: false, error: "Error al iniciar sesión" }
      }
    }
    return { success: false, error: "Error inesperado" }
  }
}

export async function logoutAction() {
  await signOut({ redirect: false })
  return { success: true }
}