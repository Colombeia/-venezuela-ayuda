'use client'

import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { Centro, CentroTipo } from '@/lib/types'

const iconMap: Record<CentroTipo, string> = {
  acopio: '📦',
  institucion: '🏛️',
  servicio: '🚑',
  otro: '📍',
}

const colorMap: Record<CentroTipo, string> = {
  acopio: '#f59e0b',
  institucion: '#3b82f6',
  servicio: '#ef4444',
  otro: '#6b7280',
}

const CustomMarker = ({ tipo, position, children }: { tipo: CentroTipo; position: [number, number]; children: React.ReactNode }) => {
  const icon = L.divIcon({
    className: 'custom-marker',
    html: `<div style="background:${colorMap[tipo]};width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 2px 8px rgba(0,0,0,0.3);border:3px solid white;">${iconMap[tipo]}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  })
  return <Marker position={position} icon={icon}>{children}</Marker>
}

interface MapaCentrosProps {
  centros: Centro[]
  selectedCentro: Centro | null
  onSelectCentro: (centro: Centro | null) => void
  center?: [number, number]
  zoom?: number
}

export function MapaCentros({ centros, selectedCentro, onSelectCentro, center = [8.5, -70], zoom = 6 }: MapaCentrosProps) {
  const mapRef = useRef<L.Map | null>(null)

  const CenterMap = ({ centro }: { centro: Centro | null }) => {
    const map = useMap()
    useEffect(() => {
      if (centro) {
        map.flyTo([centro.ubicacion.lat, centro.ubicacion.lng], 14)
      }
    }, [centro, map])
    return null
  }

  return (
    <div className="relative h-full w-full rounded-lg overflow-hidden border border-gray-200">
      <MapContainer
        ref={mapRef}
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <CenterMap centro={selectedCentro} />
        {centros.map((centro) => (
          <CustomMarker
            key={centro.id}
            tipo={centro.tipo}
            position={[centro.ubicacion.lat, centro.ubicacion.lng]}
          >
            <Popup>
              <div className="min-w-[220px] p-1">
                <h4 className="font-semibold text-gray-900">{centro.nombre}</h4>
                <p className="text-sm text-gray-600">{centro.direccion}</p>
                <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${
                  centro.tipo === 'acopio' ? 'bg-amber-100 text-amber-800' :
                  centro.tipo === 'institucion' ? 'bg-blue-100 text-blue-800' :
                  centro.tipo === 'servicio' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {centro.tipo}
                </span>
              </div>
            </Popup>
          </CustomMarker>
        ))}
      </MapContainer>
    </div>
  )
}