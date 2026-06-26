export type CentroTipo = 'acopio' | 'institucion' | 'servicio' | 'otro'

export interface Contacto {
  telefono?: string
  email?: string
  web?: string
  horario?: string
  whatsapp?: string
}

export interface Centro {
  id: string
  nombre: string
  tipo: CentroTipo
  direccion: string
  ubicacion: {
    lat: number
    lng: number
  }
  pais: string
  estado: string
  ciudad: string
  contacto: Contacto
  descripcion: string
  verificado: boolean
  creado_por: string | null
  creado_en: string
}

export interface Pais {
  codigo: string
  nombre: string
  emoji: string
  centrosCount: number
}

export const PAISES: Pais[] = [
  { codigo: 'VE', nombre: 'Venezuela', emoji: '🇻🇪', centrosCount: 0 },
  { codigo: 'CO', nombre: 'Colombia', emoji: '🇨🇴', centrosCount: 0 },
  { codigo: 'PA', nombre: 'Panamá', emoji: '🇵🇦', centrosCount: 0 },
]

export const TIPOS_CENTRO: { value: CentroTipo; label: string; icon: string; color: string }[] = [
  { value: 'acopio', label: 'Centro de Acopio', icon: '📦', color: 'bg-amber-500' },
  { value: 'institucion', label: 'Institución', icon: '🏛️', color: 'bg-blue-500' },
  { value: 'servicio', label: 'Servicio de Ayuda', icon: '🚑', color: 'bg-red-500' },
  { value: 'otro', label: 'Otro', icon: '📍', color: 'bg-gray-500' },
]

export const ORGANIZACIONES_BASE = [
  { nombre: 'Cruz Roja', tipo: 'institucion' as CentroTipo, icon: '🏥' },
  { nombre: 'Médicos Sin Fronteras', tipo: 'servicio' as CentroTipo, icon: '🩺' },
  { nombre: 'Rotary Club', tipo: 'institucion' as CentroTipo, icon: '⚙️' },
]