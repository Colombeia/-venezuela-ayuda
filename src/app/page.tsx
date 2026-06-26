'use client'

import dynamic from 'next/dynamic'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { Centro, PAISES, CentroTipo } from '@/lib/types'
import { CentroCard } from '@/components/CentroCard'
import { CountryFilter } from '@/components/CountryFilter'
import { SearchForm } from '@/components/SearchForm'
import { MapPin, Loader2, AlertCircle, Info, Shield, Users, Heart } from 'lucide-react'

const MapaCentros = dynamic(() => import('@/components/MapaCentros').then(m => m.MapaCentros), {
  ssr: false,
  loading: () => <div className="h-[400px] rounded-lg border border-gray-200 flex items-center justify-center bg-gray-50"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>,
})

export default function HomePage() {
  const [centros, setCentros] = useState<Centro[]>([])
  const [filteredCentros, setFilteredCentros] = useState<Centro[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPais, setSelectedPais] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchTipo, setSearchTipo] = useState<CentroTipo | 'todos'>('todos')
  const [useLocation, setUseLocation] = useState(false)
  const [selectedCentro, setSelectedCentro] = useState<Centro | null>(null)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState({ total: 0, verified: 0, paises: 0 })

  const fetchCentros = useCallback(async () => {
    const supabase = createClient()
    setLoading(true)
    setError(null)
    try {
      let query = supabase.from('centros').select('*').eq('verificado', true)
      if (selectedPais) query = query.eq('pais', selectedPais === 'VE' ? 'Venezuela' : selectedPais === 'CO' ? 'Colombia' : 'Panamá')
      if (searchTipo !== 'todos') query = query.eq('tipo', searchTipo)
      const { data, error: err } = await query.order('creado_en', { ascending: false })
      if (err) throw err
      setCentros(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar centros')
    } finally {
      setLoading(false)
    }
  }, [selectedPais, searchTipo])

  useEffect(() => {
    const supabase = createClient()
    fetchCentros()
    const channel = supabase
      .channel('centros_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'centros', filter: 'verificado=eq.true' }, () => {
        fetchCentros()
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [fetchCentros])

  useEffect(() => {
    let filtered = centros
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(c =>
        c.nombre.toLowerCase().includes(q) ||
        c.direccion.toLowerCase().includes(q) ||
        c.ciudad.toLowerCase().includes(q) ||
        c.estado?.toLowerCase().includes(q)
      )
    }
    if (userLocation) {
      filtered = [...filtered].sort((a, b) => {
        const distA = Math.hypot(a.ubicacion.lat - userLocation[0], a.ubicacion.lng - userLocation[1])
        const distB = Math.hypot(b.ubicacion.lat - userLocation[0], b.ubicacion.lng - userLocation[1])
        return distA - distB
      })
    }
    setFilteredCentros(filtered)
    setStats({
      total: centros.length,
      verified: centros.filter(c => c.verificado).length,
      paises: new Set(centros.map(c => c.pais)).size,
    })
  }, [centros, searchQuery, userLocation])

  const handleSearch = (query: string, tipo: CentroTipo | 'todos', useLoc: boolean) => {
    setSearchQuery(query)
    setSearchTipo(tipo)
    setUseLocation(useLoc)
    if (useLoc && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
        () => alert('No se pudo obtener tu ubicación')
      )
    } else {
      setUserLocation(null)
    }
  }

  const handlePaisChange = (pais: string | null) => {
    setSelectedPais(pais)
    setSearchQuery('')
    setUserLocation(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando centros de ayuda...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Centros de Ayuda</h1>
                <p className="text-sm text-gray-500">Terremoto Venezuela 2026 - Información solidaria</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <span className="flex items-center gap-1 px-3 py-1 bg-green-50 text-green-700 rounded-full">
                <Shield className="h-3.5 w-3.5" />
                Verificados
              </span>
              <span className="flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-full">
                <Users className="h-3.5 w-3.5" />
                {stats.total} centros
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          <aside className="lg:col-span-1 space-y-6 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sticky top-24">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-blue-600" />
                Buscar ayuda
              </h2>
              <SearchForm
                onSearch={handleSearch}
                initialQuery={searchQuery}
                initialTipo={searchTipo}
              />
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Filtrar por país</h3>
              <CountryFilter
                paises={PAISES.map(p => ({ ...p, centrosCount: centros.filter(c => c.pais === (p.codigo === 'VE' ? 'Venezuela' : p.codigo === 'CO' ? 'Colombia' : 'Panamá')).length }))}
                selectedPais={selectedPais}
                onSelectPais={handlePaisChange}
              />
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-5 text-white">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Info className="h-5 w-5" />
                ¿Cómo ayudar?
              </h3>
              <ul className="space-y-2 text-sm text-blue-50">
                <li className="flex items-start gap-2">✅ Verifica la información antes de ir</li>
                <li className="flex items-start gap-2">✅ Llama antes para confirmar horarios</li>
                <li className="flex items-start gap-2">✅ Lleva donaciones en buen estado</li>
                <li className="flex items-start gap-2">✅ Respeta las normas de cada centro</li>
              </ul>
            </div>
          </aside>

          <div className="lg:col-span-2 space-y-6 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <MapaCentros
                centros={filteredCentros}
                selectedCentro={selectedCentro}
                onSelectCentro={setSelectedCentro}
                center={userLocation || [8.5, -70]}
                zoom={userLocation ? 12 : 6}
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3" role="alert">
                <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-red-700">{error}</p>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  {filteredCentros.length} centro{filteredCentros.length !== 1 ? 's' : ''} encontrado{filteredCentros.length !== 1 ? 's' : ''}
                  {selectedPais && <span className="ml-2 text-sm text-gray-500">en {PAISES.find(p => p.codigo === selectedPais)?.nombre}</span>}
                  {userLocation && <span className="ml-2 text-sm text-blue-600">(ordenados por distancia)</span>}
                </h2>
                {searchQuery && (
                  <button
                    onClick={() => { setSearchQuery(''); handleSearch('', searchTipo, useLocation) }}
                    className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                  >
                    Limpiar búsqueda
                  </button>
                )}
              </div>

              {filteredCentros.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                  <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron centros</h3>
                  <p className="text-gray-500 mb-4">Intenta ampliar tu búsqueda o selecciona otro país</p>
                  <button
                    onClick={() => { setSearchQuery(''); setSelectedPais(null); setSearchTipo('todos'); setUserLocation(null); handleSearch('', 'todos', false) }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Ver todos los centros
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2" role="list">
                  {filteredCentros.map((centro) => (
                    <CentroCard
                      key={centro.id}
                      centro={centro}
                      onClick={() => setSelectedCentro(selectedCentro?.id === centro.id ? null : centro)}
                      isSelected={selectedCentro?.id === centro.id}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500">
          <p>Datos actualizados en tiempo real • Fuentes: Cruz Roja, MSF, Rotary Club, comunidad</p>
          <p className="mt-1">¿Quieres agregar un centro? <a href="/agregar" className="text-blue-600 hover:underline font-medium">Colabora aquí</a></p>
        </div>
      </footer>
    </div>
  )
}