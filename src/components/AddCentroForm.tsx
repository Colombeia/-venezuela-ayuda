'use client'

import { useState, FormEvent } from 'react'
import { MapPin, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import { CentroTipo, TIPOS_CENTRO, PAISES } from '@/lib/types'
import { createClient } from '@/lib/supabase'
import L from 'leaflet'

interface AddCentroFormProps {
  onSuccess?: () => void
}

export function AddCentroForm({ onSuccess }: AddCentroFormProps) {
  const [step, setStep] = useState<'form' | 'map' | 'success'>('form')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mapPosition, setMapPosition] = useState<[number, number]>([8.5, -70])

  const [formData, setFormData] = useState({
    nombre: '',
    tipo: 'institucion' as CentroTipo,
    direccion: '',
    pais: 'VE',
    estado: '',
    ciudad: '',
    contacto: {
      telefono: '',
      email: '',
      web: '',
      horario: '',
      whatsapp: '',
    },
    descripcion: '',
  })

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const updateContacto = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, contacto: { ...prev.contacto, [field]: value } }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (!formData.nombre.trim() || !formData.direccion.trim() || !formData.ciudad.trim()) {
      setError('Complete los campos obligatorios: nombre, dirección y ciudad')
      setLoading(false)
      return
    }

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      const { error: insertError } = await supabase.from('centros').insert({
        nombre: formData.nombre.trim(),
        tipo: formData.tipo,
        direccion: formData.direccion.trim(),
        ubicacion: `POINT(${mapPosition[1]} ${mapPosition[0]})`,
        pais: formData.pais,
        estado: formData.estado.trim() || null,
        ciudad: formData.ciudad.trim(),
        contacto: formData.contacto,
        descripcion: formData.descripcion.trim() || null,
        verificado: false,
        creado_por: user?.id || null,
      })

      if (insertError) throw insertError

      setStep('success')
      setTimeout(() => {
        onSuccess?.()
        setStep('form')
        setFormData({
          nombre: '',
          tipo: 'institucion',
          direccion: '',
          pais: 'VE',
          estado: '',
          ciudad: '',
          contacto: { telefono: '', email: '', web: '', horario: '', whatsapp: '' },
          descripcion: '',
        })
      }, 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al enviar. Intente de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const handleMapClick = (e: L.LeafletMouseEvent) => {
    setMapPosition([e.latlng.lat, e.latlng.lng])
    setStep('form')
  }

  if (step === 'success') {
    return (
      <div className="text-center py-12" role="alert">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">¡Centro enviado para revisión!</h3>
        <p className="text-gray-600 mb-6">Gracias por contribuir. Nuestro equipo verificará la información y lo publicará pronto.</p>
        <button
          onClick={() => setStep('form')}
          className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Agregar otro centro
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6" role="form" aria-label="Formulario para agregar centro de ayuda">
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <span className={`px-2 py-0.5 rounded-full ${step === 'form' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>1. Datos</span>
        <span className="mx-1">→</span>
        <span className={`px-2 py-0.5 rounded-full ${step === 'map' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>2. Ubicación</span>
        <span className="mx-1">→</span>
        <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">3. Enviar</span>
      </div>

      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl" role="alert">
          <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {step === 'form' && (
        <div className="space-y-5">
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-1">
              Nombre del centro <span className="text-red-500">*</span>
            </label>
            <input
              id="nombre"
              type="text"
              value={formData.nombre}
              onChange={(e) => updateField('nombre', e.target.value)}
              placeholder="Ej: Cruz Roja Venezolana - Sede Caracas"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              autoComplete="off"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de centro <span className="text-red-500">*</span></label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup" aria-label="Tipo de centro">
              {TIPOS_CENTRO.map((t) => (
                <label
                  key={t.value}
                  className={`relative cursor-pointer ${formData.tipo === t.value ? 'ring-2 ring-offset-2' : ''}`}
                >
                  <input
                    type="radio"
                    name="tipo"
                    value={t.value}
                    checked={formData.tipo === t.value}
                    onChange={() => updateField('tipo', t.value as CentroTipo)}
                    className="sr-only"
                  />
                  <div className={`p-3 rounded-xl border-2 text-center transition-all ${
                    formData.tipo === t.value
                      ? `${t.color.replace('bg-', 'border-')} bg-${t.color.replace('bg-', '').replace('500', '50')}`
                      : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <div className="text-2xl mb-1">{t.icon}</div>
                    <div className="text-sm font-medium">{t.label}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="direccion" className="block text-sm font-medium text-gray-700 mb-1">
              Dirección completa <span className="text-red-500">*</span>
            </label>
            <textarea
              id="direccion"
              value={formData.direccion}
              onChange={(e) => updateField('direccion', e.target.value)}
              placeholder="Dirección exacta, referencias, número depto depto, piso..."
              rows={2}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pais" className="block text-sm font-medium text-gray-700 mb-1">País</label>
              <select
                id="pais"
                value={formData.pais}
                onChange={(e) => updateField('pais', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {PAISES.map((p) => (
                  <option key={p.codigo} value={p.codigo}>{p.emoji} {p.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="estado" className="block text-sm font-medium text-gray-700 mb-1">Estado / Provincia</label>
              <input
                id="estado"
                type="text"
                value={formData.estado}
                onChange={(e) => updateField('estado', e.target.value)}
                placeholder="Ej: Miranda, Zulia, Cundinamarca..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="ciudad" className="block text-sm font-medium text-gray-700 mb-1">
                Ciudad <span className="text-red-500">*</span>
              </label>
              <input
                id="ciudad"
                type="text"
                value={formData.ciudad}
                onChange={(e) => updateField('ciudad', e.target.value)}
                placeholder="Ej: Caracas, Bogotá, Ciudad de Panamá"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <fieldset className="space-y-4">
            <legend className="text-sm font-medium text-gray-700">Información de contacto</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="telefono" className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                <input
                  id="telefono"
                  type="tel"
                  value={formData.contacto.telefono}
                  onChange={(e) => updateContacto('telefono', e.target.value)}
                  placeholder="+58 212 555 0000"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                <input
                  id="whatsapp"
                  type="tel"
                  value={formData.contacto.whatsapp}
                  onChange={(e) => updateContacto('whatsapp', e.target.value)}
                  placeholder="+58 414 555 0000"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  id="email"
                  type="email"
                  value={formData.contacto.email}
                  onChange={(e) => updateContacto('email', e.target.value)}
                  placeholder="contacto@ejemplo.org"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label htmlFor="web" className="block text-sm font-medium text-gray-700 mb-1">Web / Redes</label>
                <input
                  id="web"
                  type="url"
                  value={formData.contacto.web}
                  onChange={(e) => updateContacto('web', e.target.value)}
                  placeholder="https://ejemplo.org"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="horario" className="block text-sm font-medium text-gray-700 mb-1">Horario de atención</label>
                <input
                  id="horario"
                  type="text"
                  value={formData.contacto.horario}
                  onChange={(e) => updateContacto('horario', e.target.value)}
                  placeholder="Lun-Vie 8:00-16:00, Sáb 9:00-13:00, Dom Cerrado / 24/7"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </fieldset>

          <div>
            <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 mb-1">Descripción / Servicios</label>
            <textarea
              id="descripcion"
              value={formData.descripcion}
              onChange={(e) => updateField('descripcion', e.target.value)}
              placeholder="Describa los servicios que ofrece, qué donaciones recibe, requisitos, etc."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setStep('map')}
            className="w-full py-3 px-6 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center justify-center gap-2"
            disabled={loading}
          >
            <MapPin className="h-5 w-5" />
            Siguiente: Seleccionar ubicación en el mapa
          </button>
        </div>
      )}

      {step === 'map' && (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <MapPin className="h-6 w-6 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-blue-900">Haga clic en el mapa para marcar la ubicación exacta</p>
                <p className="text-sm text-blue-700 mt-1">Arrastre el mapa y use la rueda del ratón para hacer zoom. La precisión ayuda a que las personas lo encuentren.</p>
              </div>
            </div>
          </div>

          <div className="relative h-[400px] rounded-xl overflow-hidden border border-gray-200">
            <iframe
              title="Seleccionar ubicación"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapPosition[1]-0.01}%2C${mapPosition[0]-0.01}%2C${mapPosition[1]+0.01}%2C${mapPosition[0]+0.01}&layer=mapnik&marker=${mapPosition[0]}%2C${mapPosition[1]}`}
              style={{ width: '100%', height: '100%', border: 0 }}
              allowFullScreen
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-6 h-6 bg-blue-600 rounded-full transform -translate-x-1/2 -translate-y-1/2 border-4 border-white shadow-lg" />
            </div>
          </div>

          <div className="text-sm text-gray-500 text-center">
            Coordenadas: {mapPosition[0].toFixed(6)}, {mapPosition[1].toFixed(6)}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep('form')}
              className="flex-1 py-3 px-6 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
            >
              Volver
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="flex-1 py-3 px-6 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Enviar para revisión</>}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}