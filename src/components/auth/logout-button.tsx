'use client'

import { clearUserId } from "@/hooks/auth/use-user-id"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { signOut } from "next-auth/react"
import { logoutAction } from "@/actions/auth/auth"


export function LogoutButtonAlt() {

  const queryClient = useQueryClient();
  const logoutMutation = useMutation({
    mutationFn: async () => {
      // Limpiar el userId del caché
      clearUserId(queryClient)

      // Limpiar los permisos
      queryClient.removeQueries({ queryKey: ['user-permissions'] })

      // Limpiar otras queries si las tienes
      queryClient.clear() // O limpiar todo

      // Hacer logout de NextAuth
      await logoutAction();
      await signOut({ callbackUrl: "/" })
    },
    onSuccess: () => {
      console.log('Sesión cerrada exitosamente')
    }
  })

  return (
    <button
      onClick={() => logoutMutation.mutate()}
      disabled={logoutMutation.isPending}
      className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50"
    >
      {logoutMutation.isPending ? "Cerrando sesión..." : "Cerrar Sesión"}
    </button>
  )
}