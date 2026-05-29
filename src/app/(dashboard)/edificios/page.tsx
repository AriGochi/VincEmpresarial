import { auth } from "@/lib/auth"
import { EdificioManager } from "@/components/edificios/EdificioManager"

export default async function EdificiosPage() {
  const session = await auth()
  const isAdmin = session?.user?.role === "ADMIN"

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          Infraestructura
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Gestión de Ubicaciones
        </h1>
      </div>

      <EdificioManager isAdmin={isAdmin} />
    </div>
  )
}
