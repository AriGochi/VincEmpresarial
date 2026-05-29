import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Salida autocontenida para imagen Docker mínima (ver Dockerfile)
  output: "standalone",
}

export default nextConfig
