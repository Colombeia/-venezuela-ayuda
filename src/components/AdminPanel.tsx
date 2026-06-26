'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Centro, CentroTipo } from '@/lib/types'
import { Loader2, CheckCircle, XCircle, Eye, Edit, Trash2, Filter, Download } from 'lucide-react'

const TIPOS_LABEL: Record<CentroTipo, string> = {
  acopio: '📦 Acopio',
  institucion: '🏛️ Institución',
  servicio: '🚑 Servicio',
  otro: '📍 Otro',
}

export function AdminPanel() {
  const [centros, setCentros] = useState<Centro[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'verified' | 'pending'>('pending')
  const [search, setSearch] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    fetchCentros()
    const channel = supabase
      .channel('centros_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'centros' }, () => {
        fetchCentros()
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  const fetchCentros = async () => {
    const supabase = createClient()
    setLoading(true)
    let query = supabase.from('centros').select('*').order('creado_en', { ascending: false })
    if (filter === 'verified') query = query.eq('verificado', true)
    if (filter === 'pending') query = query.eq('verificado', false)
    const { data, error } = await query
    if (error) console.error(error)
    else setCentros(data || [])
    setLoading(false)
  }

  const toggleVerificado = async (id: string, current: boolean) => {
    const supabase = createClient()
    setActionLoading(id)
    const { error } = await supabase.from('centros').update({ verificado: !current }).eq('id', id)
    if (error) alert('Error: ' + error.message)
    setActionLoading(null)
  }

  const deleteCentro = async (id: string) => {
    const supabase = createClient()
    if (!confirm('¿Eliminar este centro permanentemente?')) return
    setActionLoading(id)
    const { error } = await supabase.from('centros').delete().eq('id', id)
    if (error) alert('Error: ' + error.message)
    setActionLoading(null)
  }

  const exportCSV = () => {
    const headers = ['ID', 'Nombre', 'Tipo', 'País', 'Estado', 'Ciudad', 'Dirección', 'Teléfono', 'Email', 'Web', 'Verificado', 'Fecha']
    const rows = centros.map(c => [
      c.id,
      c.nombre,
      TIPOS_LABEL[c.tipo],
      c.pais,
      c.estado || '',
      c.ciudad,
      c.direccion,
      c.contacto.telefono || '',
      c.contacto.email || '',
      c.contacto.web || '',
      c.verificado ? 'Sí' : 'No',
      new Date(c.creado_en).toLocaleString(),
    ])
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `centros-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  const filteredCentros = centros.filter(c =>
    c.nombre.toLowerCase().includes(search.toLowerCase()) ||
    c.ciudad.toLowerCase().includes(search.toLowerCase()) ||
    c.estado?.toLowerCase().includes(search.toLowerCase()) ||
    c.pais.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Panel de Administración</h2>
        <div className="flex items-center gap-3">
          <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            <Download className="h-4 w-4" />
            Exportar CSV
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, ciudad, estado..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="pending">Pendientes de verificación</option>
          <option value="verified">Verificados</option>
          <option value="all">Todos</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm" role="table">
          <thead>
            <tr className="bg-gray-50 text-left text-gray-500 font-medium">
              <th className="p-3">Centro</th>
              <th className="p-3 hidden md:table-cell">Ubicación</th>
              <th className="p-3 hidden lg:table-cell">Contacto</th>
              <th className="p-3">Tipo</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Fecha</th>
              <th className="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredCentros.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-gray-500">
                  No hay centros {filter === 'pending' ? 'pendientes' : filter === 'verified' ? 'verificados' : ''}
                </td>
              </tr>
            ) : (
              filteredCentros.map((centro) => (
                <tr key={centro.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-3">
                    <div className="font-medium text-gray-900">{centro.nombre}</div>
                    <div className="text-xs text-gray-500">{centro.direccion}</div>
                  </td>
                  <td className="p-3 hidden md:table-cell text-gray-600">
                    {centro.ciudad}, {centro.estado || '—'}, {centro.pais}
                  </td>
                  <td className="p-3 hidden lg:table-cell text-gray-600">
                    {centro.contacto.telefono || centro.contacto.email ? (
                      <>
                        {centro.contacto.telefono && <div className="text-xs">📞 {centro.contacto.telefono}</div>}
                        {centro.contacto.email && <div className="text-xs">✉️ {centro.contacto.email}</div>}
                      </>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="p-3">
                    <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                      {TIPOS_LABEL[centro.tipo]}
                    </span>
                  </td>
                  <td className="p-3">
                    {centro.verificado ? (
                      <span className="inline-flex items-center gap-1 text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        Verificado
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-600">
                        <XCircle className="h-4 w-4" />
                        Pendiente
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-gray-500 hidden sm:table-cell">
                    {new Date(centro.creado_en).toLocaleDateString()}
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => toggleVerificado(centro.id, centro.verificado)}
                        disabled={actionLoading === centro.id}
                        className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                        title={centro.verificado ? 'Desverificar' : 'Verificar'}
                      >
                        {actionLoading === centro.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : centro.verificado ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-amber-600" />
                        )}
                      </button>
                      <button
                        onClick={() => deleteCentro(centro.id)}
                        disabled={actionLoading === centro.id}
                        className="p-2 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filteredCentros.length > 0 && (
        <div className="text-sm text-gray-500 text-center py-4">
          Mostrando {filteredCentros.length} de {centros.length} centros
        </div>
      )}
    </div>
  )
}