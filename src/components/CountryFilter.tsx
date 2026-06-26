'use client'

import { Pais } from '@/lib/types'

interface CountryFilterProps {
  paises: Pais[]
  selectedPais: string | null
  onSelectPais: (pais: string | null) => void
}

export function CountryFilter({ paises, selectedPais, onSelectPais }: CountryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por país">
      <button
        onClick={() => onSelectPais(null)}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
          selectedPais === null
            ? 'bg-blue-600 text-white shadow-sm'
            : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
        }`}
        aria-pressed={selectedPais === null}
      >
        Todos los países
      </button>
      {paises.map((pais) => (
        <button
          key={pais.codigo}
          onClick={() => onSelectPais(pais.codigo)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 ${
            selectedPais === pais.codigo
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
          aria-pressed={selectedPais === pais.codigo}
        >
          <span>{pais.emoji}</span>
          <span>{pais.nombre}</span>
          {pais.centrosCount > 0 && (
            <span className={`px-1.5 py-0.5 text-xs rounded-full ${
              selectedPais === pais.codigo ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
            }`}>
              {pais.centrosCount}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}