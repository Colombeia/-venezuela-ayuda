'use client'

import { AddCentroForm } from '@/components/AddCentroForm'
import { Heart, Shield, Users, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function AgregarPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 py-4">
            <Link href="/" className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Agregar centro de ayuda</h1>
                <p className="text-sm text-gray-500">Contribuye con información verificada</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
          <div className="mb-8">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full">1. Datos</span>
              <span className="mx-1">→</span>
              <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">2. Ubicación</span>
              <span className="mx-1">→</span>
              <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">3. Enviar</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Registra un nuevo centro</h2>
            <p className="mt-2 text-gray-600">Tu aporte ayuda a damnificados a encontrar ayuda cerca de ellos. Todos los centros pasan por verificación antes de publicarse.</p>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <Shield className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-blue-900">Verificación manual</p>
              <p className="text-xs text-blue-700 mt-1">Nuestro equipo revisa cada envío</p>
            </div>
            <div className="bg-green-50 rounded-xl p-4 text-center">
              <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-green-900">Comunidad solidaria</p>
              <p className="text-xs text-green-700 mt-1">Miles de personas usan esta info</p>
            </div>
            <div className="bg-amber-50 rounded-xl p-4 text-center">
              <Heart className="h-8 w-8 text-amber-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-amber-900">Impacto real</p>
              <p className="text-xs text-amber-700 mt-1">Tu dato puede salvar vidas</p>
            </div>
          </div>

          <AddCentroForm onSuccess={() => window.location.reload()} />
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 py-6">
        <div className="max-w-3xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>¿Encontraste un error? <a href="/" className="text-blue-600 hover:underline">Volver al buscador</a></p>
        </div>
      </footer>
    </div>
  )
}