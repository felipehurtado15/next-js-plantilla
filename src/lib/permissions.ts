// lib/permissions.ts
import { prisma } from "./prisma"

export type Effect = "ALLOW" | "DENY"

export interface PermissionCheck {
  resource: string
  action: string
  conditions?: Record<string, any>
}

export interface Policy {
  effect: Effect
  priority: number
  conditions?: any
}

/**
 * Verifica si un usuario tiene permiso para realizar una acción en un recurso
 * @param userId - ID del usuario
 * @param resource - Recurso (ej: "posts", "users")
 * @param action - Acción (ej: "create", "read", "update", "delete")
 * @param context - Contexto adicional para evaluar condiciones
 * @returns true si tiene permiso, false si no
 */
export async function can(
  userId: string,
  resource: string,
  action: string,
  context?: Record<string, any>
): Promise<boolean> {
  // 1. Obtener políticas directas del usuario
  const userPolicies = await prisma.userPolicy.findMany({
    where: {
      userId,
      permission: {
        resource,
        action,
      },
    },
    include: {
      permission: true,
    },
    orderBy: {
      priority: 'desc', // Mayor prioridad primero
    },
  })

  // 2. Obtener políticas de los roles del usuario
  const rolePolicies = await prisma.rolePolicy.findMany({
    where: {
      role: {
        users: {
          some: {
            userId,
          },
        },
      },
      permission: {
        resource,
        action,
      },
    },
    include: {
      permission: true,
    },
  })

  // 3. Evaluar políticas del usuario (tienen prioridad)
  for (const policy of userPolicies) {
    if (evaluateConditions(policy.conditions, context)) {
      return policy.effect === "ALLOW"
    }
  }

  // 4. Evaluar políticas de roles
  for (const policy of rolePolicies) {
    if (evaluateConditions(policy.conditions, context)) {
      return policy.effect === "ALLOW"
    }
  }

  // 5. Por defecto, denegar acceso
  return false
}

/**
 * Verifica si un usuario tiene al menos uno de los permisos especificados
 */
export async function canAny(
  userId: string,
  checks: PermissionCheck[]
): Promise<boolean> {
  for (const check of checks) {
    const hasPermission = await can(
      userId,
      check.resource,
      check.action,
      check.conditions
    )
    if (hasPermission) return true
  }
  return false
}

/**
 * Verifica si un usuario tiene todos los permisos especificados
 */
export async function canAll(
  userId: string,
  checks: PermissionCheck[]
): Promise<boolean> {
  for (const check of checks) {
    const hasPermission = await can(
      userId,
      check.resource,
      check.action,
      check.conditions
    )
    if (!hasPermission) return false
  }
  return true
}

/**
 * Obtiene todos los permisos efectivos de un usuario
 */
export async function getUserPermissions(userId: string) {
  // Permisos del usuario
  const userPolicies = await prisma.userPolicy.findMany({
    where: { userId },
    include: {
      permission: true,
    },
  })

  // Permisos de roles
  const rolePolicies = await prisma.rolePolicy.findMany({
    where: {
      role: {
        users: {
          some: { userId },
        },
      },
    },
    include: {
      permission: true,
      role: true,
    },
  })

  return {
    user: userPolicies.map(p => ({
      resource: p.permission.resource,
      action: p.permission.action,
      effect: p.effect,
      priority: p.priority,
    })),
    roles: rolePolicies.map(p => ({
      resource: p.permission.resource,
      action: p.permission.action,
      effect: p.effect,
      roleName: p.role.name,
    })),
  }
}

/**
 * Verifica si un usuario tiene un rol específico
 */
export async function hasRole(userId: string, roleName: string): Promise<boolean> {
  const userRole = await prisma.userRole.findFirst({
    where: {
      userId,
      role: {
        name: roleName,
      },
    },
  })

  return !!userRole
}

/**
 * Obtiene todos los roles de un usuario
 */
export async function getUserRoles(userId: string) {
  const userRoles = await prisma.userRole.findMany({
    where: { userId },
    include: {
      role: true,
    },
  })

  return userRoles.map(ur => ur.role)
}

/**
 * Evalúa condiciones de una política
 * Las condiciones son expresiones JSON que se evalúan contra el contexto
 */
function evaluateConditions(
  conditions: any,
  context?: Record<string, any>
): boolean {
  // Si no hay condiciones, la política aplica
  if (!conditions) return true

  // Si no hay contexto pero hay condiciones, no aplica
  if (!context) return false

  try {
    // Ejemplo de condiciones:
    // { "ownerId": "$userId" } - El recurso debe pertenecer al usuario
    // { "status": "published" } - El recurso debe estar publicado
    // { "department": "$userDepartment" } - Mismo departamento

    for (const [key, value] of Object.entries(conditions)) {
      if (typeof value === 'string' && value.startsWith('$')) {
        // Variable de contexto
        const contextKey = value.slice(1)
        if (context[key] !== context[contextKey]) {
          return false
        }
      } else {
        // Valor literal
        if (context[key] !== value) {
          return false
        }
      }
    }

    return true
  } catch (error) {
    console.error('Error evaluating conditions:', error)
    return false
  }
}