import { auth } from "@/auth"
import { LogoutButtonAlt } from "@/components/auth/logout-button"
import { CanAccess } from "@/components/permissions/CanAccess"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  const session = await auth()

 /* if (!session) {
    redirect("/login")
  }*/

  return (
    <div>
      {JSON.stringify(session)}
      <br />
      <LogoutButtonAlt/>

      <br />
     
      <CanAccess resource="users" action="manage_roles">
         <h1>Hola Mundo</h1>
      </CanAccess>
    </div>
  )
}