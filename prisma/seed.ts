import "dotenv/config"
import {
  PrismaClient,
  CategoriaEvaluacion,
} from "../src/generated/prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

function generarSalas(prefix: string, count: number): { espacio: string }[] {
  return Array.from({ length: count }, (_, i) => ({
    espacio: `${prefix}${String(i + 1).padStart(3, "0")}`,
  }))
}

function generarZonas(
  config: Array<[start: number, end: number, piso: string]>
): { espacio: string; piso: string }[] {
  return config.flatMap(([start, end, piso]) =>
    Array.from({ length: end - start + 1 }, (_, i) => ({
      espacio: `Zona técnica ${String(start + i).padStart(2, "0")}`,
      piso,
    }))
  )
}

type EspacioDef = {
  espacio: string
  piso?: string
  idGrupo: number
  idTipoEspacio: number
}

function paraEdificio(
  idGrupo: number,
  idTipoEspacio: number,
  items: { espacio: string; piso?: string }[]
): EspacioDef[] {
  return items.map(({ espacio, piso }) => ({
    espacio,
    piso,
    idGrupo,
    idTipoEspacio,
  }))
}

const DEFAULT_AREAS = [
  "General",
  "Servicios Generales",
  "Instalaciones Eléctricas",
  "Plomería y Agua",
  "Higiene y Limpieza",
  "Conservación de Edificios",
  "Soporte Tecnológico",
]

async function main() {
  // Full reset — FK-safe deletion order
  await prisma.logAccion.deleteMany()
  await prisma.reporte.deleteMany()
  await prisma.personal.deleteMany()
  await prisma.user.deleteMany() // cascades Account + Session
  await prisma.verificationToken.deleteMany()
  await prisma.area.deleteMany()
  await prisma.espacio.deleteMany()
  await prisma.grupo.deleteMany()
  await prisma.tipoEspacio.deleteMany()

  // ── Áreas responsables ──────────────────────────────────────────────────────
  await prisma.area.createMany({
    data: DEFAULT_AREAS.map(nombre => ({ nombre })),
  })
  const generalArea = await prisma.area.findUniqueOrThrow({
    where: { nombre: "General" },
  })

  // ── Tipos de espacio ────────────────────────────────────────────────────────
  await prisma.tipoEspacio.createMany({
    data: [
      {
        id: 1,
        nombre: "Aula",
        categoriaEvaluacion: CategoriaEvaluacion.SALONES,
      },
      {
        id: 2,
        nombre: "Laboratorio",
        categoriaEvaluacion: CategoriaEvaluacion.SALONES,
      },
      {
        id: 3,
        nombre: "Taller",
        categoriaEvaluacion: CategoriaEvaluacion.SALONES,
      },
      {
        id: 4,
        nombre: "Servicio Sanitario",
        categoriaEvaluacion: CategoriaEvaluacion.SANITARIOS,
      },
      {
        id: 5,
        nombre: "Área Administrativa",
        categoriaEvaluacion: CategoriaEvaluacion.SALONES,
      },
      {
        id: 6,
        nombre: "Área Común",
        categoriaEvaluacion: CategoriaEvaluacion.AREAS_COMUNES,
      },
    ],
  })

  // ── Grupos (27) ─────────────────────────────────────────────────────────────
  await prisma.grupo.createMany({
    data: [
      // Aulas
      { id: 1, nombre: "Bloque J" },
      { id: 2, nombre: "Bloque A1" },
      { id: 3, nombre: "Bloque A2" },
      { id: 4, nombre: "Bloque A3" },
      { id: 5, nombre: "Bloque A4" },
      { id: 6, nombre: "Bloque A5" },
      { id: 7, nombre: "Bloque A6" },
      { id: 8, nombre: "Bloque A7" },
      { id: 9, nombre: "Bloque A8" },
      { id: 10, nombre: "Bloque A9" },
      { id: 11, nombre: "Bloque A10" },
      { id: 12, nombre: "Bloque A11" },
      { id: 13, nombre: "Bloque PG" },
      { id: 14, nombre: "Centro Tecnológico" },
      // Laboratorios
      { id: 15, nombre: "Laboratorios Generales" },
      { id: 16, nombre: "Laboratorio 1" },
      { id: 17, nombre: "Laboratorio 2" },
      { id: 18, nombre: "Laboratorio 3" },
      { id: 19, nombre: "Laboratorio 4" },
      // Taller
      { id: 20, nombre: "Área de Medios" },
      // Servicio Sanitario
      { id: 21, nombre: "Servicios Sanitarios" },
      // Área Administrativa
      { id: 22, nombre: "Edificio Administrativo" },
      { id: 23, nombre: "Centro Documental" },
      { id: 24, nombre: "Edificio Académico" },
      { id: 25, nombre: "Edificio Formación" },
      // Área Común
      { id: 26, nombre: "Centro Integral" },
      { id: 27, nombre: "Zonas Comunes" },
    ],
  })

  // ── Espacios (436) ──────────────────────────────────────────────────────────
  const espacios: EspacioDef[] = [
    // ── Aulas (tipo 1) ────────────────────────────────────────────────────────
    ...paraEdificio(1, 1, generarSalas("J-", 7)),
    ...paraEdificio(2, 1, generarSalas("B1-", 15)),
    ...paraEdificio(3, 1, generarSalas("B2-", 15)),
    ...paraEdificio(4, 1, generarSalas("B3-", 19)),
    ...paraEdificio(5, 1, generarSalas("B4-", 12)),
    ...paraEdificio(6, 1, generarSalas("B5-", 19)),
    ...paraEdificio(7, 1, generarSalas("B6-", 21)),
    ...paraEdificio(8, 1, generarSalas("B7-", 18)),
    ...paraEdificio(9, 1, generarSalas("B8-", 27)),
    ...paraEdificio(10, 1, generarSalas("B9-", 16)),
    ...paraEdificio(11, 1, generarSalas("B10-", 23)),
    ...paraEdificio(12, 1, generarSalas("B11-", 34)),
    ...paraEdificio(13, 1, generarSalas("PG-", 25)),
    ...paraEdificio(14, 1, [
      { espacio: "Aula 1" },
      { espacio: "Aula 2" },
      { espacio: "Aula 3" },
      { espacio: "Aula 4" },
      { espacio: "Aula 5" },
      { espacio: "Aula 6" },
      { espacio: "Aula 7" },
      { espacio: "Aula 8" },
      { espacio: "Aula 9" },
    ]),

    // ── Laboratorios (tipo 2) ─────────────────────────────────────────────────
    ...paraEdificio(15, 2, [
      { espacio: "Lab. Experimental 1" },
      { espacio: "Lab. Experimental 2" },
      { espacio: "Lab. Experimental 3" },
      { espacio: "Lab. Experimental 4" },
    ]),
    ...paraEdificio(
      16,
      2,
      generarZonas([
        [1, 10, "Planta Baja"],
        [11, 12, "1er Piso"],
      ])
    ),
    ...paraEdificio(17, 2, generarZonas([[1, 8, "Planta Baja"]])),
    ...paraEdificio(
      18,
      2,
      generarZonas([
        [1, 10, "Planta Baja"],
        [11, 20, "1er Piso"],
        [21, 33, "2do Piso"],
      ])
    ),
    ...paraEdificio(
      19,
      2,
      generarZonas([
        [1, 10, "Planta Baja"],
        [11, 14, "1er Piso"],
      ])
    ),

    // ── Taller (tipo 3) ───────────────────────────────────────────────────────
    ...paraEdificio(20, 3, [
      { espacio: "Taller Audiovisual" },
      { espacio: "Taller Editorial" },
      { espacio: "Taller Multimedia" },
    ]),

    // ── Servicios Sanitarios (tipo 4) — 48 espacios ───────────────────────────
    ...paraEdificio(21, 4, [
      { espacio: "Bloque Norte planta baja", piso: "Planta Baja" },
      { espacio: "Bloque Norte 1er piso", piso: "1er Piso" },
      { espacio: "Bloque Norte 2do piso", piso: "2do Piso" },
      { espacio: "Bloque Sur planta baja", piso: "Planta Baja" },
      { espacio: "Bloque Sur 1er piso", piso: "1er Piso" },
      { espacio: "Bloque Sur 2do piso", piso: "2do Piso" },
      { espacio: "Bloque Este planta baja", piso: "Planta Baja" },
      { espacio: "Bloque Este 1er piso", piso: "1er Piso" },
      { espacio: "Bloque Este 2do piso", piso: "2do Piso" },
      { espacio: "Bloque Oeste planta baja", piso: "Planta Baja" },
      { espacio: "Bloque Oeste 1er piso", piso: "1er Piso" },
      { espacio: "Bloque Oeste 2do piso", piso: "2do Piso" },
      { espacio: "Zona Académica planta baja", piso: "Planta Baja" },
      { espacio: "Zona Académica 1er piso", piso: "1er Piso" },
      { espacio: "Zona Académica 2do piso", piso: "2do Piso" },
      { espacio: "Zona Administrativa planta baja", piso: "Planta Baja" },
      { espacio: "Zona Administrativa 1er piso", piso: "1er Piso" },
      { espacio: "Zona Administrativa 2do piso", piso: "2do Piso" },
      { espacio: "Centro Documental" },
      { espacio: "Centro Tecnológico 1er piso", piso: "1er Piso" },
      { espacio: "Centro Tecnológico 2do piso", piso: "2do Piso" },
      { espacio: "Centro de Idiomas 2do piso", piso: "2do Piso" },
      { espacio: "Edificio Multiusos planta baja", piso: "Planta Baja" },
      { espacio: "Edificio Multiusos 1er piso", piso: "1er Piso" },
      { espacio: "Edificio Multiusos 2do piso", piso: "2do Piso" },
      { espacio: "Centro de Atención planta baja", piso: "Planta Baja" },
      { espacio: "Centro de Atención 1er piso", piso: "1er Piso" },
      { espacio: "Centro de Atención 2do piso", piso: "2do Piso" },
      { espacio: "Anexo Norte" },
      { espacio: "Edificio de Servicios planta baja", piso: "Planta Baja" },
      { espacio: "Edificio de Servicios 1er piso", piso: "1er Piso" },
      { espacio: "Edificio de Servicios 2do piso", piso: "2do Piso" },
      { espacio: "Área de Extensión" },
      { espacio: "Torre Administrativa planta baja", piso: "Planta Baja" },
      { espacio: "Torre Administrativa 1er piso", piso: "1er Piso" },
      { espacio: "Torre Administrativa 2do piso", piso: "2do Piso" },
      { espacio: "Kiosco Norte" },
      { espacio: "Kiosco Oriente" },
      { espacio: "Mixto" },
      { espacio: "Multigénero" },
      { espacio: "Laboratorio 1" },
      { espacio: "Laboratorio 2" },
      { espacio: "Laboratorio 3 planta baja", piso: "Planta Baja" },
      { espacio: "Laboratorio 3 1er piso", piso: "1er Piso" },
      { espacio: "Laboratorio 3 2do piso", piso: "2do Piso" },
      { espacio: "Laboratorio 4" },
      { espacio: "Sala de personal" },
      { espacio: "Auditorio principal" },
    ]),

    // ── Área Administrativa (tipo 5) ──────────────────────────────────────────
    ...paraEdificio(22, 5, [
      { espacio: "Planta Baja", piso: "Planta Baja" },
      { espacio: "Primer Piso", piso: "1er Piso" },
      { espacio: "Segundo Piso", piso: "2do Piso" },
    ]),
    ...paraEdificio(23, 5, [
      { espacio: "Planta Baja", piso: "Planta Baja" },
      { espacio: "Primer Piso", piso: "1er Piso" },
    ]),
    ...paraEdificio(24, 5, [
      { espacio: "PB - Atención institucional", piso: "Planta Baja" },
      { espacio: "PB - Tutorías", piso: "Planta Baja" },
      { espacio: "PB - Sala principal", piso: "Planta Baja" },
      { espacio: "PB - Soporte técnico", piso: "Planta Baja" },
      { espacio: "1er Piso - División académica", piso: "1er Piso" },
      { espacio: "2do Piso - Apoyo académico", piso: "2do Piso" },
      { espacio: "2do Piso - Laboratorio de idiomas", piso: "2do Piso" },
      { espacio: "2do Piso - Plataforma educativa", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 1", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 2", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 3", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 4", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 5", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 6", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 7", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 8", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 9", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 10", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 11", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 12", piso: "2do Piso" },
      { espacio: "2do Piso - Sala asesoría 13", piso: "2do Piso" },
      { espacio: "2do Piso - Sala de juntas", piso: "2do Piso" },
      { espacio: "2do Piso - Sala de profesores", piso: "2do Piso" },
      { espacio: "2do Piso - Sistemas", piso: "2do Piso" },
    ]),
    ...paraEdificio(25, 5, [
      { espacio: "PB - Educación continua", piso: "Planta Baja" },
      { espacio: "PB - Sala A", piso: "Planta Baja" },
      { espacio: "PB - Sala B", piso: "Planta Baja" },
      { espacio: "PB - Sala C", piso: "Planta Baja" },
      { espacio: "PB - Sala D", piso: "Planta Baja" },
      { espacio: "PB - Sala E", piso: "Planta Baja" },
      { espacio: "1er Piso - Sala F", piso: "1er Piso" },
      { espacio: "1er Piso - Sala G", piso: "1er Piso" },
      { espacio: "1er Piso - Modalidad abierta", piso: "1er Piso" },
      { espacio: "2do Piso - Centro de idiomas", piso: "2do Piso" },
      { espacio: "2do Piso - Sala H", piso: "2do Piso" },
      { espacio: "2do Piso - Sala I", piso: "2do Piso" },
    ]),

    // ── Área Común (tipo 6) ───────────────────────────────────────────────────
    ...paraEdificio(26, 6, [
      { espacio: "Planta Baja", piso: "Planta Baja" },
      { espacio: "Primer Piso", piso: "1er Piso" },
      { espacio: "Segundo Piso", piso: "2do Piso" },
      { espacio: "Área deportiva administrativa" },
      { espacio: "Gimnasio cubierto" },
      { espacio: "Canchas exteriores" },
      { espacio: "Sala cultural" },
    ]),
    ...paraEdificio(27, 6, [
      { espacio: "Zona deportiva" },
      { espacio: "Plaza Norte" },
      { espacio: "Plaza Sur" },
      { espacio: "Explanada central" },
      { espacio: "Jardín académico" },
      { espacio: "Punto de apoyo estudiantil" },
    ]),
  ]

  const result = await prisma.espacio.createMany({ data: espacios })

  // ── Usuarios ─────────────────────────────────────────────────────────────────
  const [adminPwd, staffPwd, tecnicoPwd] = await Promise.all([
    bcrypt.hash("admin123", 10),
    bcrypt.hash("staff123", 10),
    bcrypt.hash("tecnico123", 10),
  ])

  await prisma.user.createMany({
    data: [
      {
        email: "admin@gimi.local",
        name: "Administrador GIMI",
        password: adminPwd,
        role: "ADMIN",
        areaId: generalArea.id,
      },
      {
        email: "staff@gimi.local",
        name: "Responsable de Sede",
        password: staffPwd,
        role: "STAFF",
        areaId: generalArea.id,
      },
      {
        email: "tecnico@gimi.local",
        name: "Personal Técnico",
        password: tecnicoPwd,
        role: "TECNICO",
        areaId: generalArea.id,
      },
    ],
  })

  console.log("[GIMI] Carga inicial de datos completada")
  console.log(`  Áreas responsables: ${DEFAULT_AREAS.length}`)
  console.log("  Tipos de espacio: 6")
  console.log("  Edificios / grupos: 27")
  console.log(`  Espacios: ${result.count}`)
  console.log("  Usuarios: 3 (admin, responsable, técnico)")
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
