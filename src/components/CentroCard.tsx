'use client'

import { Centro, CentroTipo } from '@/lib/types'
import { Phone, Mail, Globe, MapPin, Clock, CheckCircle, Shield } from 'lucide-react'

const iconMap: Record<CentroTipo, string> = {
  acopio: '📦',
  institucion: '🏛️',
  servicio: '🚑',
  otro: '📍',
}

const colorMap: Record<CentroTipo, string> = {
  acopio: 'bg-amber-100 text-amber-800 border-amber-200',
  institucion: 'bg-blue-100 text-blue-800 border-blue-200',
  servicio: 'bg-red-100 text-red-800 border-red-200',
  otro: 'bg-gray-100 text-gray-800 border-gray-200',
}

interface CentroCardProps {
  centro: Centro
  onClick?: () => void
  isSelected?: boolean
}

export function CentroCard({ centro, onClick, isSelected = false }: CentroCardProps) {
  const { contacto, ubicacion, ...rest } = centro

  return (
    <article
      onClick={onClick}
      className={`relative group cursor-pointer transition-all duration-200 rounded-xl border p-4 ${
        isSelected
          ? 'border-blue-500 bg-blue-50 shadow-lg ring-2 ring-blue-500/20'
          : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
      }`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
    >
      {centro.verificado && (
        <div className="absolute top-3 right-3 flex items-center gap-1 text-green-600">
          <CheckCircle className="h-4 w-4" />
          <span className="text-xs font-medium">Verificado</span>
        </div>
      )}

      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-white border-2"
          style={{ borderColor: colorMap[centro.tipo].split(' ')[0].replace('bg-', 'border-').replace('100', '300') }}>
          {iconMap[centro.tipo]}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-900 truncate">{centro.nombre}</h3>
            <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full border ${colorMap[centro.tipo]}`}>
              {centro.tipo}
            </span>
          </div>

          <p className="mt-1 text-sm text-gray-600 flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-gray-400" />
            {centro.direccion}, {centro.ciudad}, {centro.estado}, {centro.pais}
          </p>

          <div className="mt-3 flex flex-wrap gap-3 text-sm text-gray-600">
            {contacto.telefono && (
              <a href={`tel:${contacto.telefono}`} className="flex items-center gap-1 hover:text-blue-600 transition-colors" onClick={(e) => e.stopPropagation()}>
                <Phone className="h-3.5 w-3.5" />
                {contacto.telefono}
              </a>
            )}
            {contacto.email && (
              <a href={`mailto:${contacto.email}`} className="flex items-center gap-1 hover:text-blue-600 transition-colors" onClick={(e) => e.stopPropagation()}>
                <Mail className="h-3.5 w-3.5" />
                {contacto.email}
              </a>
            )}
            {contacto.web && (
              <a href={contacto.web} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-blue-600 transition-colors" onClick={(e) => e.stopPropagation()}>
                <Globe className="h-3.5 w-3.5" />
                Web
              </a>
            )}
            {contacto.horario && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {contacto.horario}
              </span>
            )}
          </div>

          {centro.descripcion && (
            <p className="mt-3 text-sm text-gray-500 line-clamp-2">{centro.descripcion}</p>
          )}
        </div>
      </div>

      <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-xs text-gray-400">
        Lat: {ubicacion.lat.toFixed(4)}, Lng: {ubicacion.lng.toFixed(4)}
      </div>
    </article>
  )
}