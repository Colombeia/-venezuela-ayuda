'use client'

import { useState, FormEvent } from 'react'
import { Search, Filter, MapPin, X } from 'lucide-react'
import { CentroTipo, TIPOS_CENTRO } from '@/lib/types'

interface SearchFormProps {
  onSearch: (query: string, tipo: CentroTipo | 'todos', useLocation: boolean) => void
  initialQuery?: string
  initialTipo?: CentroTipo | 'todos'
}

export function SearchForm({ onSearch, initialQuery = '', initialTipo = 'todos' }: SearchFormProps) {
  const [query, setQuery] = useState(initialQuery)
  const [tipo, setTipo] = useState<CentroTipo | 'todos'>(initialTipo)
  const [useLocation, setUseLocation] = useState(false)
  const [locationLoading, setLocationLoading] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSearch(query.trim(), tipo, useLocation)
  }

  const handleLocation = async () => {
    if (!navigator.geolocation) {
      alert('Geolocalización no soportada en este navegador')
      return
    }
    setLocationLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUseLocation(true)
        onSearch('', tipo, true)
        setLocationLoading(false)
      },
      () => {
        alert('No se pudo obtener tu ubicación. Activa los permisos de ubicación.')
        setLocationLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const clearFilters = () => {
    setQuery('')
    setTipo('todos')
    setUseLocation(false)
    onSearch('', 'todos', false)
  }

  const hasFilters = query || tipo !== 'todos' || useLocation

  return (
    <form onSubmit={handleSubmit} className="space-y-4" role="search" aria-label="Buscar centros de ayuda">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre, dirección, ciudad..."
          className="w-full pl-10 pr-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          aria-label="Buscar centros"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de centro</label>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo de centro">
          <label className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border-2 cursor-pointer transition-all ${
            tipo === 'todos'
              ? 'border-blue-500 bg-blue-50 text-blue-700'
              : 'border-gray-200 text-gray-600 hover:border-gray-300'
          }`}>
            <input
              type="radio"
              name="tipo"
              value="todos"
              checked={tipo === 'todos'}
              onChange={() => setTipo('todos')}
              className="sr-only"
            />
            <span>Todos</span>
          </label>
          {TIPOS_CENTRO.map((t) => (
            <label
              key={t.value}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border-2 cursor-pointer transition-all ${
                tipo === t.value
                  ? `${t.color.replace('bg-', 'border-').replace('500', '500')} bg-${t.color.replace('bg-', '').replace('500', '50')} text-${t.color.replace('bg-', '').replace('500', '700')}`
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <input
                type="radio"
                name="tipo"
                value={t.value}
                checked={tipo === t.value}
                onChange={() => setTipo(t.value)}
                className="sr-only"
              />
              <span className="text-lg">{t.icon}</span>
              <span className="font-medium">{t.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleLocation}
          disabled={locationLoading}
          className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <MapPin className="h-5 w-5" aria-hidden="true" />
          {locationLoading ? 'Ubicando...' : useLocation ? 'Usando tu ubicación ✓' : 'Usar mi ubicación'}
        </button>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="flex items-center gap-1.5 px-3 py-2.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="h-4 w-4" />
            Limpiar filtros
          </button>
        )}

        <button
          type="submit"
          className="flex-1 py-2.5 px-4 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <Filter className="h-5 w-5 mr-2" aria-hidden="true" />
          Buscar
        </button>
      </div>
    </form>
  )
}