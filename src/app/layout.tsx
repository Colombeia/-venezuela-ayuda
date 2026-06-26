import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Centros de Ayuda - Terremoto Venezuela 2026",
  description: "Buscador de centros de acopio, instituciones y servicios de ayuda para damnificados del terremoto en Venezuela, Colombia y Panamá",
  keywords: ["terremoto", "Venezuela", "ayuda humanitaria", "centros de acopio", "Cruz Roja", "Médicos Sin Fronteras", "Rotary Club"],
  openGraph: {
    title: "Centros de Ayuda - Terremoto Venezuela 2026",
    description: "Encuentra centros de acopio, instituciones y servicios de ayuda cerca de ti",
    type: "website",
    locale: "es_VE",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="min-h-full flex flex-col bg-gray-50">
        {children}
      </body>
    </html>
  )
}