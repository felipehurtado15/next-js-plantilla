'use server'

import { prisma } from "@/lib/prisma"
import { hashPassword } from "@/lib/password"

export interface RegisterData {
  name: string
  email: string
  password: string
}

export interface RegisterResponse {
  success: boolean
  error?: string
  user?: {
    id: string
    email: string
    name: string
  }
}

export async function registerUser(data: RegisterData): Promise<RegisterResponse> {
  try {
    // Validar datos
    if (!data.email || !data.password || !data.name) {
      return {
        success: false,
        error: "Todos los campos son requeridos"
      }
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(data.email)) {
      return {
        success: false,
        error: "Email inválido"
      }
    }

    // Validar longitud de contraseña
    if (data.password.length < 6) {
      return {
        success: false,
        error: "La contraseña debe tener al menos 6 caracteres"
      }
    }

    // Verificar si el usuario ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email }
    })

    if (existingUser) {
      return {
        success: false,
        error: "Este email ya está registrado"
      }
    }

    // Hashear la contraseña
    const hashedPassword = await hashPassword(data.password)

    // Crear el usuario
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
      }
    })

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name!
      }
    }
  } catch (error) {
    console.error('Error en registro:', error)
    return {
      success: false,
      error: "Error al crear la cuenta"
    }
  }
}