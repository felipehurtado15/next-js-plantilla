import { auth } from "@/auth";
import { can } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

interface ActionResult<T = undefined> {
  success: boolean;
  error?: string;
  data?: T;
}

/**
 * Crea un nuevo usuario
 */
export const createItem = async (user: Prisma.UserCreateInput): Promise<ActionResult> => {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autenticado" };

  const hasPermission = await can(session.user.id!, "users", "create");
  if (!hasPermission) return { success: false, error: "No tienes permiso para crear usuarios" };

  try {
    await prisma.user.create({ data: user });
    return { success: true };
  } catch (error) {
    console.error("Error al crear usuario:", error);
    return { success: false, error: "Error al crear el usuario" };
  }
};

/**
 * Actualiza un usuario existente
 */
export const updateItem = async (idItem: string, user: Prisma.UserUpdateInput): Promise<ActionResult> => {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autenticado" };

  const hasPermission = await can(session.user.id!, "users", "update");
  if (!hasPermission) return { success: false, error: "No tienes permiso para actualizar usuarios" };

  try {
    await prisma.user.update({
      where: { id: idItem },
      data: user,
    });
    return { success: true };
  } catch (error) {
    console.error("Error al actualizar usuario:", error);
    return { success: false, error: "Error al actualizar el usuario" };
  }
};

/**
 * Elimina lógicamente un usuario
 */
export const deleteItem = async (idItem: string): Promise<ActionResult> => {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autenticado" };

  const hasPermission = await can(session.user.id!, "users", "delete");
  if (!hasPermission) return { success: false, error: "No tienes permiso para eliminar usuarios" };

  try {
    await prisma.user.update({
      where: { id: idItem },
      data: {
        deleted: true,
        deletedAt: new Date(),
        deletedBy: session.user.id!,
      },
    });
    return { success: true };
  } catch (error) {
    console.error("Error al eliminar usuario:", error);
    return { success: false, error: "Error al eliminar el usuario" };
  }
};

/**
 * Obtiene un usuario por ID
 */
export const singleItem = async (idItem: string): Promise<ActionResult<Prisma.UserUncheckedCreateInput>> => {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autenticado" };

  const hasPermission = await can(session.user.id!, "users", "read");
  if (!hasPermission) return { success: false, error: "No tienes permiso para ver usuarios" };

  try {
    const user = await prisma.user.findFirst({
      where: { id: idItem, deleted: false },
    });
    if (!user) return { success: false, error: "Usuario no encontrado" };
    return { success: true, data: user };
  } catch (error) {
    console.error("Error al obtener usuario:", error);
    return { success: false, error: "Error al obtener el usuario" };
  }
};

/**
 * Obtiene todos los usuarios activos con paginación
 */
export const allItems = async (limit = 100, page = 1): Promise<ActionResult<Prisma.UserUncheckedCreateInput[]>> => {
  const session = await auth();
  if (!session?.user) return { success: false, error: "No autenticado" };

  const hasPermission = await can(session.user.id!, "users", "read");
  if (!hasPermission) return { success: false, error: "No tienes permiso para ver usuarios" };

  try {
    const users = await prisma.user.findMany({
      where: { deleted: false },
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { id: "desc" },
    });
    return { success: true, data: users };
  } catch (error) {
    console.error("Error al listar usuarios:", error);
    return { success: false, error: "Error al listar usuarios" };
  }
};
