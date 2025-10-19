// app/actions/permissions.ts
'use server'

import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { can } from "@/lib/permissions"

// ============================================
// ROLES
// ============================================

export async function assignRoleToUser(userId: string, roleId: string) {
  const session = await auth()
  if (!session?.user) {
    return { success: false, error: "No autenticado" }
  }

  // Verificar que el usuario actual tiene permiso
  const hasPermission = await can(session.user.id || '', "users", "manage_roles")
  if (!hasPermission) {
    return { success: false, error: "No tienes permiso para asignar roles" }
  }

  try {
    await prisma.userRole.create({
      data: {
        userId,
        roleId,
      },
    })

    return { success: true }
  } catch (error) {
    return { success: false, error: "Error al asignar rol" }
  }
}

export async function removeRoleFromUser(userId: string, roleId: string) {
  const session = await auth()
  if (!session?.user) {
    return { success: false, error: "No autenticado" }
  }

  const hasPermission = await can(session.user.id || '', "users", "manage_roles")
  if (!hasPermission) {
    return { success: false, error: "No tienes permiso para remover roles" }
  }

  try {
    await prisma.userRole.deleteMany({
      where: {
        userId,
        roleId,
      },
    })

    return { success: true }
  } catch (error) {
    return { success: false, error: "Error al remover rol" }
  }
}

export async function createRole(name: string, description?: string) {
  const session = await auth()
  if (!session?.user) {
    return { success: false, error: "No autenticado" }
  }

  const hasPermission = await can(session.user.id || '', "roles", "create")
  if (!hasPermission) {
    return { success: false, error: "No tienes permiso para crear roles" }
  }

  try {
    const role = await prisma.role.create({
      data: {
        name,
        description,
      },
    })

    return { success: true, role }
  } catch (error) {
    return { success: false, error: "Error al crear rol" }
  }
}

// ============================================
// PERMISOS
// ============================================

export async function createPermission(
  resource: string,
  action: string,
  description?: string
) {
  const session = await auth()
  if (!session?.user) {
    return { success: false, error: "No autenticado" }
  }

  const hasPermission = await can(session.user.id || '', "permissions", "create")
  if (!hasPermission) {
    return { success: false, error: "No tienes permiso para crear permisos" }
  }

  try {
    const permission = await prisma.permission.create({
      data: {
        resource,
        action,
        description,
      },
    })

    return { success: true, permission }
  } catch (error) {
    return { success: false, error: "Error al crear permiso" }
  }
}

// ============================================
// POLÍTICAS DE ROL
// ============================================

export async function assignPermissionToRole(
  roleId: string,
  permissionId: string,
  effect: "ALLOW" | "DENY" = "ALLOW",
  conditions?: any
) {
  const session = await auth()
  if (!session?.user) {
    return { success: false, error: "No autenticado" }
  }

  const hasPermission = await can(session.user.id || '', "roles", "manage_permissions")
  if (!hasPermission) {
    return { success: false, error: "No tienes permiso para asignar permisos a roles" }
  }

  try {
    const policy = await prisma.rolePolicy.create({
      data: {
        roleId,
        permissionId,
        effect,
        conditions,
      },
    })

    return { success: true, policy }
  } catch (error) {
    return { success: false, error: "Error al asignar permiso al rol" }
  }
}

export async function removePermissionFromRole(
  roleId: string,
  permissionId: string
) {
  const session = await auth()
  if (!session?.user) {
    return { success: false, error: "No autenticado" }
  }

  const hasPermission = await can(session.user.id || '', "roles", "manage_permissions")
  if (!hasPermission) {
    return { success: false, error: "No tienes permiso para remover permisos de roles" }
  }

  try {
    await prisma.rolePolicy.deleteMany({
      where: {
        roleId,
        permissionId,
      },
    })

    return { success: true }
  } catch (error) {
    return { success: false, error: "Error al remover permiso del rol" }
  }
}

// ============================================
// POLÍTICAS DE USUARIO
// ============================================

export async function assignPermissionToUser(
  userId: string,
  permissionId: string,
  effect: "ALLOW" | "DENY" = "ALLOW",
  priority: number = 0,
  conditions?: string
) {
  const session = await auth()
  if (!session?.user) {
    return { success: false, error: "No autenticado" }
  }

  const hasPermission = await can(session.user.id || '', "users", "manage_permissions")
  if (!hasPermission) {
    return { success: false, error: "No tienes permiso para asignar permisos a usuarios" }
  }

  try {
    const policy = await prisma.userPolicy.create({
      data: {
        userId,
        permissionId,
        effect,
        priority,
        conditions,
      },
    })

    return { success: true, policy }
  } catch (error) {
    return { success: false, error: "Error al asignar permiso al usuario" }
  }
}

export async function removePermissionFromUser(
  userId: string,
  permissionId: string
) {
  const session = await auth()
  if (!session?.user) {
    return { success: false, error: "No autenticado" }
  }

  const hasPermission = await can(session.user.id || '', "users", "manage_permissions")
  if (!hasPermission) {
    return { success: false, error: "No tienes permiso para remover permisos de usuarios" }
  }

  try {
    await prisma.userPolicy.deleteMany({
      where: {
        userId,
        permissionId,
      },
    })

    return { success: true }
  } catch (error) {
    return { success: false, error: "Error al remover permiso del usuario" }
  }
}

// ============================================
// CONSULTAS
// ============================================

export async function getUserPermissionsAction(userId: string) {
  const session = await auth()
  if (!session?.user) {
    return { success: false, error: "No autenticado" }
  }

  // Solo puede ver sus propios permisos o si tiene permiso de gestión
  if (session.user.id || '' !== userId) {
    const hasPermission = await can(session.user.id || '', "users", "view_permissions")
    if (!hasPermission) {
      return { success: false, error: "No tienes permiso para ver permisos de otros usuarios" }
    }
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        // relaciones
        roles: {
          select: {
            role: {
              select: {
                name: true,
                policies: {
                  select: {
                    effect: true,
                    permission: {
                      select: {
                        resource: true,
                        action: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        policies: {
          select: {
            effect: true,
            permission: {
              select: {
                resource: true,
                action: true,
              },
            },
          },
        },
      },
    })


    if (!user) {
      return { success: false, error: "Usuario no encontrado" }
    }

    return { success: true, user }
  } catch (error) {
    return { success: false, error: "Error al obtener permisos" }
  }
}