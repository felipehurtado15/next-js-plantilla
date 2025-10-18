// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ============================================
  // 1. CREAR PERMISOS
  // ============================================
  console.log('📋 Creating permissions...')
  
  const permissions = [
    // Posts
    { resource: 'posts', action: 'create', description: 'Crear posts' },
    { resource: 'posts', action: 'read', description: 'Leer posts' },
    { resource: 'posts', action: 'update', description: 'Actualizar posts' },
    { resource: 'posts', action: 'delete', description: 'Eliminar posts' },
    { resource: 'posts', action: 'publish', description: 'Publicar posts' },
    
    // Users
    { resource: 'users', action: 'create', description: 'Crear usuarios' },
    { resource: 'users', action: 'read', description: 'Leer usuarios' },
    { resource: 'users', action: 'update', description: 'Actualizar usuarios' },
    { resource: 'users', action: 'delete', description: 'Eliminar usuarios' },
    { resource: 'users', action: 'manage_roles', description: 'Gestionar roles de usuarios' },
    { resource: 'users', action: 'manage_permissions', description: 'Gestionar permisos de usuarios' },
    { resource: 'users', action: 'view_permissions', description: 'Ver permisos de usuarios' },
    
    // Roles
    { resource: 'roles', action: 'create', description: 'Crear roles' },
    { resource: 'roles', action: 'read', description: 'Leer roles' },
    { resource: 'roles', action: 'update', description: 'Actualizar roles' },
    { resource: 'roles', action: 'delete', description: 'Eliminar roles' },
    { resource: 'roles', action: 'manage_permissions', description: 'Gestionar permisos de roles' },
    
    // Permissions
    { resource: 'permissions', action: 'create', description: 'Crear permisos' },
    { resource: 'permissions', action: 'read', description: 'Leer permisos' },
    { resource: 'permissions', action: 'update', description: 'Actualizar permisos' },
    { resource: 'permissions', action: 'delete', description: 'Eliminar permisos' },
  ]

  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: {
        resource_action: {
          resource: perm.resource,
          action: perm.action,
        },
      },
      update: {},
      create: perm,
    })
  }

  console.log('✅ Permissions created')

  // ============================================
  // 2. CREAR ROLES
  // ============================================
  console.log('👥 Creating roles...')

  // Rol: Admin
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: {
      name: 'admin',
      description: 'Administrador con acceso completo',
    },
  })

  // Rol: Editor
  const editorRole = await prisma.role.upsert({
    where: { name: 'editor' },
    update: {},
    create: {
      name: 'editor',
      description: 'Editor de contenido',
    },
  })

  // Rol: Viewer
  const viewerRole = await prisma.role.upsert({
    where: { name: 'viewer' },
    update: {},
    create: {
      name: 'viewer',
      description: 'Solo lectura',
    },
  })

  console.log('✅ Roles created')

  // ============================================
  // 3. ASIGNAR PERMISOS A ROLES
  // ============================================
  console.log('🔒 Assigning permissions to roles...')

  // Admin: Todos los permisos
  const allPermissions = await prisma.permission.findMany()
  for (const permission of allPermissions) {
    await prisma.rolePolicy.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: permission.id,
        effect: 'ALLOW',
      },
    })
  }

  // Editor: Permisos de posts y lectura de usuarios
  const editorPermissions = await prisma.permission.findMany({
    where: {
      OR: [
        { resource: 'posts' },
        { resource: 'users', action: 'read' },
      ],
    },
  })
  for (const permission of editorPermissions) {
    await prisma.rolePolicy.upsert({
      where: {
        roleId_permissionId: {
          roleId: editorRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: editorRole.id,
        permissionId: permission.id,
        effect: 'ALLOW',
      },
    })
  }

  // Viewer: Solo lectura
  const viewerPermissions = await prisma.permission.findMany({
    where: {
      action: 'read',
    },
  })
  for (const permission of viewerPermissions) {
    await prisma.rolePolicy.upsert({
      where: {
        roleId_permissionId: {
          roleId: viewerRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: viewerRole.id,
        permissionId: permission.id,
        effect: 'ALLOW',
      },
    })
  }

  console.log('✅ Permissions assigned to roles')

  // ============================================
  // 4. CREAR USUARIOS
  // ============================================
  console.log('👤 Creating users...')

  const hashedPassword = await bcrypt.hash('password123', 10)

  // Usuario Admin
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: hashedPassword,
    },
  })

  // Usuario Editor
  const editorUser = await prisma.user.upsert({
    where: { email: 'editor@example.com' },
    update: {},
    create: {
      email: 'editor@example.com',
      name: 'Editor User',
      password: hashedPassword,
    },
  })

  // Usuario Viewer
  const viewerUser = await prisma.user.upsert({
    where: { email: 'viewer@example.com' },
    update: {},
    create: {
      email: 'viewer@example.com',
      name: 'Viewer User',
      password: hashedPassword,
    },
  })

  // Usuario Normal (sin rol específico)
  const normalUser = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      name: 'Normal User',
      password: hashedPassword,
    },
  })

  console.log('✅ Users created')

  // ============================================
  // 5. ASIGNAR ROLES A USUARIOS
  // ============================================
  console.log('🎭 Assigning roles to users...')

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: adminRole.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: adminRole.id,
    },
  })

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: editorUser.id,
        roleId: editorRole.id,
      },
    },
    update: {},
    create: {
      userId: editorUser.id,
      roleId: editorRole.id,
    },
  })

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: viewerUser.id,
        roleId: viewerRole.id,
      },
    },
    update: {},
    create: {
      userId: viewerUser.id,
      roleId: viewerRole.id,
    },
  })

  console.log('✅ Roles assigned to users')

  // ============================================
  // 6. POLÍTICAS PERSONALIZADAS DE USUARIO
  // ============================================
  console.log('⚙️ Creating custom user policies...')

  // Ejemplo: El usuario normal puede crear posts (permiso específico)
  const createPostPermission = await prisma.permission.findFirst({
    where: {
      resource: 'posts',
      action: 'create',
    },
  })

  if (createPostPermission) {
    await prisma.userPolicy.upsert({
      where: {
        userId_permissionId: {
          userId: normalUser.id,
          permissionId: createPostPermission.id,
        },
      },
      update: {},
      create: {
        userId: normalUser.id,
        permissionId: createPostPermission.id,
        effect: 'ALLOW',
        priority: 10, // Alta prioridad
      },
    })
  }

  // Ejemplo: Denegar al editor eliminar posts (sobrescribe permiso del rol)
  const deletePostPermission = await prisma.permission.findFirst({
    where: {
      resource: 'posts',
      action: 'delete',
    },
  })

  if (deletePostPermission) {
    await prisma.userPolicy.upsert({
      where: {
        userId_permissionId: {
          userId: editorUser.id,
          permissionId: deletePostPermission.id,
        },
      },
      update: {},
      create: {
        userId: editorUser.id,
        permissionId: deletePostPermission.id,
        effect: 'DENY',
        priority: 20, // Muy alta prioridad para sobrescribir rol
      },
    })
  }

  console.log('✅ Custom user policies created')

  // ============================================
  // RESUMEN
  // ============================================
  console.log('\n🎉 Database seeded successfully!\n')
  console.log('📊 Summary:')
  console.log('─────────────────────────────────────────')
  console.log('Users created:')
  console.log('  👤 admin@example.com / password123 (Admin)')
  console.log('  👤 editor@example.com / password123 (Editor)')
  console.log('  👤 viewer@example.com / password123 (Viewer)')
  console.log('  👤 user@example.com / password123 (Custom permissions)')
  console.log('\nRoles:')
  console.log('  🔴 admin - Full access')
  console.log('  🟡 editor - Posts + Users read (but DENY delete posts)')
  console.log('  🟢 viewer - Read only')
  console.log('\nCustom Policies:')
  console.log('  ✨ user@example.com can create posts (no role)')
  console.log('  🚫 editor@example.com CANNOT delete posts (override)')
  console.log('─────────────────────────────────────────\n')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })