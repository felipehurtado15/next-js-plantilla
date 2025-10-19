'use client'

import { usePermissions } from "@/hooks/auth/use-permissions"
import { ReactNode } from "react"

interface CanAccessProps {
  resource: string
  action: string
  children: ReactNode
  fallback?: ReactNode
  loading?: ReactNode
}

/**
 * Componente para renderizar condicionalmente basado en permisos
 */
export function CanAccess({ 
  resource, 
  action, 
  children, 
  fallback = null,
  loading = null 
}: CanAccessProps) {
  const { can, isLoading } = usePermissions()

  if (isLoading) {
    return <>{loading}</>
  }

  if (can(resource, action)) {
    return <>{children}</>
  }

  return <>{fallback}</>
}

interface HasRoleProps {
  role: string
  children: ReactNode
  fallback?: ReactNode
  loading?: ReactNode
}

/**
 * Componente para renderizar condicionalmente basado en roles
 */
export function HasRole({ 
  role, 
  children, 
  fallback = null,
  loading = null 
}: HasRoleProps) {
  const { hasRole, isLoading } = usePermissions()

  if (isLoading) {
    return <>{loading}</>
  }

  if (hasRole(role)) {
    return <>{children}</>
  }

  return <>{fallback}</>
}

interface HasAnyRoleProps {
  roles: string[]
  children: ReactNode
  fallback?: ReactNode
  loading?: ReactNode
}

/**
 * Componente para renderizar si tiene al menos uno de los roles
 */
export function HasAnyRole({ 
  roles, 
  children, 
  fallback = null,
  loading = null 
}: HasAnyRoleProps) {
  const { hasAnyRole, isLoading } = usePermissions()

  if (isLoading) {
    return <>{loading}</>
  }

  if (hasAnyRole(roles)) {
    return <>{children}</>
  }

  return <>{fallback}</>
}