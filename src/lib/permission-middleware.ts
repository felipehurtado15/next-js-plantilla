// lib/permission-middleware.ts
import { auth } from "@/auth"
import { can } from "./permissions"
import { redirect } from "next/navigation"

/**
 * HOC para proteger Server Components con permisos
 */
export async function requirePermission(
  resource: string,
  action: string,
  redirectTo: string = "/unauthorized"
) {
  const session = await auth()

  if (!session?.user?.id) {
    redirect("/login")
  }

  const hasPermission = await can(session.user.id, resource, action)

  if (!hasPermission) {
    redirect(redirectTo)
  }

  return session
}

/**
 * Verificar múltiples permisos (AND)
 */
export async function requireAllPermissions(
  checks: Array<{ resource: string; action: string }>,
  redirectTo: string = "/unauthorized"
) {
  const session = await auth()

  if (!session?.user?.id) {
    redirect("/login")
  }

  for (const check of checks) {
    const hasPermission = await can(session.user.id, check.resource, check.action)
    if (!hasPermission) {
      redirect(redirectTo)
    }
  }

  return session
}

/**
 * Verificar al menos uno de los permisos (OR)
 */
export async function requireAnyPermission(
  checks: Array<{ resource: string; action: string }>,
  redirectTo: string = "/unauthorized"
) {
  const session = await auth()

  if (!session?.user?.id) {
    redirect("/login")
  }

  let hasAnyPermission = false
  for (const check of checks) {
    const hasPermission = await can(session.user.id, check.resource, check.action)
    if (hasPermission) {
      hasAnyPermission = true
      break
    }
  }

  if (!hasAnyPermission) {
    redirect(redirectTo)
  }

  return session
}