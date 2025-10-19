import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "@/auth"

// Definimos qué rutas son públicas (rutas exactas o prefijos específicos)
const publicRoutes = ["/", "/login", "/register", "/about"]

export default auth((req) => {
  const { nextUrl } = req
  const pathname = nextUrl.pathname
  const isLoggedIn = !!req.auth

  // Validar si la ruta es pública (exacta o dentro de un grupo permitido)
  const isPublic =
    publicRoutes.includes(pathname) ||
    publicRoutes.some(
      (path) => path !== "/" && pathname.startsWith(path + "/")
    )

  //console.log({ isPublic, isLoggedIn, pathname }) // útil para depurar

  // Si no está logueado y la ruta no es pública → redirige al login
  if (!isLoggedIn && !isPublic) {
    return NextResponse.redirect(new URL("/login", nextUrl.origin))
  }

  // Si está logueado y entra al login o raíz → redirige al dashboard
  if (isLoggedIn && ["/", "/login", "/register"].includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl.origin))
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico).*)",
  ],
}
