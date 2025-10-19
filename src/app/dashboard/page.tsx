import { auth } from "@/auth"
import { LogoutButtonAlt } from "@/components/auth/logout-button"
import { CanAccess, HasAnyRole, HasRole } from "@/components/auth/permissions/CanAccess"

export default async function DashboardPage() {
  const session = await auth()


  return (
    <div>
      {JSON.stringify(session)}
      <br />
      <LogoutButtonAlt />

      <br />

      <CanAccess resource="users" action="delete" fallback={<p>Cargando....</p>}>
        <h1>Hola Mundo</h1>
      </CanAccess>

      <HasRole role="admin">
        <h2>Contenido solo para administradores</h2>
      </HasRole>

      <HasAnyRole roles={["editor", "moderator"]}>
        <h2>Contenido para editores o moderadores</h2>
      </HasAnyRole>

    </div>
  )
}