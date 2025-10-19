// hooks/use-user-id.ts
'use client'

import { QueryClient, useQuery } from "@tanstack/react-query"
import { useSession } from "next-auth/react"

interface UsePermissionsOptions {
  userId?: string
}

/**
 * Hook centralizado para gestionar el userId
 * Prioriza el userId guardado en caché sobre la sesión
 */
export function useUserId( options?: UsePermissionsOptions ) {


  const { data: session } = useSession()
  // Usa el userId explícito o el del hook centralizado
  const effectiveUserId = options?.userId || session?.user?.id;
  const { data: cachedUserId } = useQuery({
    queryKey: ['current-user-id'],
    queryFn: () => {
      // Intentar obtener de la sesión
      return effectiveUserId || null
    },
    enabled: !!effectiveUserId,
    staleTime: Infinity, // No expira nunca
    gcTime: Infinity, // No se elimina del caché
  })

  return cachedUserId || session?.user?.id || null
}

/**
 * Función para establecer manualmente el userId en caché
 * Úsala después del login
 */
export function setUserId(queryClient: QueryClient, userId: string) {
  queryClient.setQueryData(['current-user-id'], userId)
  console.log('✅ UserId guardado en caché:', userId)
}

/**
 * Función para limpiar el userId del caché
 * Úsala en el logout
 */
export function clearUserId(queryClient: QueryClient) {
  queryClient.setQueryData(['current-user-id'], null)
  queryClient.removeQueries({ queryKey: ['current-user-id'] })
  console.log('🗑️ UserId eliminado del caché')
}