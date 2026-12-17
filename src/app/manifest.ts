import type { MetadataRoute } from "next";

// App instalavel pelo navegador (Android: "Instalar app"; iPhone: "Adicionar a
// Tela de Inicio"). Servido em /manifest.webmanifest, fora do login.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Portaria Magnalog",
    short_name: "Portaria",
    description: "Entrada e saída de caminhões",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#1b3f94",
    theme_color: "#1b3f94",
    lang: "pt-BR",
    icons: [
      { src: "/icons/icone-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icone-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
