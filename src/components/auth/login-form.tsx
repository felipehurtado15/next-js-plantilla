// components/auth/login-form.tsx
'use client'

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { loginWithCredentials } from "@/actions/auth/auth"
import { getUserPermissionsAction } from "@/actions/auth/permissions"
import { setUserId } from "@/hooks/auth/use-user-id"

interface LoginFormProps {
  callbackUrl?: string
}

export function LoginForm({ callbackUrl = "/dashboard" }: LoginFormProps) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const queryClient = useQueryClient();


  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      return await loginWithCredentials(credentials)
    },
    onSuccess: async (data) => {
      const userId = data?.user?.id

      if (data.success && userId) {
        console.log('🔑 Login exitoso')

        // ✅ 1. Guardar el userId en caché PRIMERO (sync)
        setUserId(queryClient, userId)

        // ✅ 2. Cargar permisos y guardarlos directamente
        const permissionsResult = await getUserPermissionsAction(userId)

        if (permissionsResult.success) {
          queryClient.setQueryData(
            ['user-permissions', userId],
            permissionsResult.user
          )
          console.log('✅ Permisos guardados en caché')
        }
        router.push(callbackUrl)
        router.refresh()
      } else {
        console.warn("⚠️ No se recibió el ID del usuario después del login.")
      }
    },
    onError: (error) => {
      console.error('❌ Error en login:', error)
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loginMutation.mutate({ email, password })
  }

  const handleProviderLogin = (provider: "google" | "github") => {
    window.location.href = `/api/auth/signin/${provider}?callbackUrl=${callbackUrl}`
  }

  const error = loginMutation.data?.error
  const isLoading = loginMutation.isPending

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Iniciar Sesión</h2>
          <p className="mt-2 text-gray-600">Accede a tu cuenta</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {loginMutation.isSuccess && loginMutation.data?.success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            ¡Login exitoso! Redirigiendo...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100"
              placeholder="tu@email.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="off"
              disabled={isLoading}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Cargando..." : "Iniciar Sesión"}
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">O continúa con</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleProviderLogin("google")}
            disabled={isLoading}
            className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
          >
            Google
          </button>
          <button
            type="button"
            onClick={() => handleProviderLogin("github")}
            disabled={isLoading}
            className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
          >
            GitHub
          </button>
        </div>

        <p className="text-center text-sm text-gray-600">
          ¿No tienes cuenta?{" "}
          <a href="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
            Regístrate
          </a>
        </p>

        <div className="mt-4 p-3 bg-gray-50 rounded border border-gray-200">
          <p className="text-xs text-gray-600 font-semibold">Credenciales de prueba:</p>
          <p className="text-xs text-gray-600">Email: user@example.com</p>
          <p className="text-xs text-gray-600">Password: password123</p>
        </div>
      </div>
    </div>
  )
}