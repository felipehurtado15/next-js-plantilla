// hooks/use-permissions.ts
'use client'

import { getUserPermissionsAction } from "@/actions/auth/permissions"
import { useQuery } from "@tanstack/react-query"
import { useSession } from "next-auth/react"

/**
 * Hook para verificar permisos del usuario actual
 */
export function usePermissions() {
  const { data: session } = useSession()
  
  const { data, isLoading } = useQuery({
    queryKey: ['user-permissions', session?.user?.id],
    queryFn: async () => {
      if (!session?.user?.id) return null
      const result = await getUserPermissionsAction(session.user.id)
      return result.success ? result.user : null
    },
    enabled: !!session?.user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutos
  })

  /**
   * Verifica si el usuario tiene un permiso específico
   */
  const can = (resource: string, action: string): boolean => {
    if (!data) return false

    // Verificar políticas del usuario (mayor prioridad)
    const userPolicy = data.policies.find(
      p => p.permission.resource === resource && p.permission.action === action
    )

    if (userPolicy) {
      return userPolicy.effect === 'ALLOW'
    }

    // Verificar políticas de roles
    for (const userRole of data.roles) {
      const rolePolicy = userRole.role.policies.find(
        p => p.permission.resource === resource && p.permission.action === action
      )

      if (rolePolicy) {
        return rolePolicy.effect === 'ALLOW'
      }
    }

    return false
  }

  /**
   * Verifica si el usuario tiene un rol específico
   */
  const hasRole = (roleName: string): boolean => {
    if (!data) return false
    return data.roles.some(ur => ur.role.name === roleName)
  }

  /**
   * Verifica si el usuario tiene al menos uno de los roles
   */
  const hasAnyRole = (roleNames: string[]): boolean => {
    if (!data) return false
    return data.roles.some(ur => roleNames.includes(ur.role.name))
  }

  /**
   * Verifica si el usuario tiene todos los roles
   */
  const hasAllRoles = (roleNames: string[]): boolean => {
    if (!data) return false
    return roleNames.every(roleName => 
      data.roles.some(ur => ur.role.name === roleName)
    )
  }

  return {
    permissions: data,
    isLoading,
    can,
    hasRole,
    hasAnyRole,
    hasAllRoles,
  }
}

/**
 * Hook para verificar un permiso específico
 */
export function usePermission(resource: string, action: string) {
  const { can, isLoading } = usePermissions()
  return {
    hasPermission: can(resource, action),
    isLoading,
  }
}

/**
 * Hook para verificar un rol específico
 */
export function useRole(roleName: string) {
  const { hasRole, isLoading } = usePermissions()
  return {
    hasRole: hasRole(roleName),
    isLoading,
  }
}