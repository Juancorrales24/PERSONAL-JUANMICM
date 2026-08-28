import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient.js'

const VINCULOS = [
  { id: 'padre', etiqueta: 'Añadir padre/madre' },
  { id: 'pareja', etiqueta: 'Añadir pareja' },
  { id: 'hijo', etiqueta: 'Añadir hijo/a' },
  { id: 'hermano', etiqueta: 'Añadir hermano/a' },
]

const ROLES = { padre: 'padre/madre', hijo: 'hijo/a', pareja: 'pareja', hermano: 'hermano/a' }

const FORM_VACIO = {
  nombres: '', apellidos: '', sexo: 'desconocido',
  tipo_relacion: 'biologica', fecha_nacimiento: '', fecha_fallecimiento: '',
}

export default function PanelPersona({ persona, egoId, onCerrar, onCambio, onIrA, onHacerEgo }) {
  const [vinculos, setVinculos] = useState([])
  const [modo, setModo] = useState(null) // null | 'padre' | 'hijo' | ...
  const [form, setForm] = useState(FORM_VACIO)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const personaId = persona.id || persona.persona_id

  async function cargarVinculos() {
    const { data, error } = await supabase.rpc('relaciones_directas', { p_persona: personaId })
    if (error) setError(error.message)
    else setVinculos(data || [])
  }

  useEffect(() => {
    setModo(null)
    setForm(FORM_VACIO)
    setError('')
    cargarVinculos()
  }, [personaId])

  async function guardar(e) {
    e.preventDefault()
    setError('')
    if (!form.nombres.trim() || !form.apellidos.trim()) {
      setError('Nombres y apellidos son obligatorios.')
      return
    }
    setGuardando(true)
    const { error } = await supabase.rpc('agregar_pariente', {
      p_persona: personaId,
      p_vinculo: modo,
      p_nombres: form.nombres.trim(),
      p_apellidos: form.apellidos.trim(),
      p_sexo: form.sexo,
      p_tipo_relacion: form.tipo_relacion,
      p_fecha_nacimiento: form.fecha_nacimiento || null,
      p_fecha_fallecimiento: form.fecha_fallecimiento || null,
      p_notas: null,
    })
    setGuardando(false)
    if (error) { setError(error.message); return }
    setModo(null)
    setForm(FORM_VACIO)
    cargarVinculos()
    onCambio()
  }

  async function eliminarPersona() {
    if (personaId === egoId) {
      setError('No puedes eliminar tu propia ficha mientras seas el punto de referencia.')
      return
    }
    if (!confirm(`¿Eliminar a ${persona.nombres} ${persona.apellidos}? También se borran sus vínculos.`)) return
    const { error } = await supabase.from('person').delete().eq('id', personaId)
    if (error) { setError(error.message); return }
    onCerrar()
    onCambio()
  }

  const porRol = (rol) => vinculos.filter((v) => v.vinculo === rol)

  return (
    <>
      <div className="panel-fondo" onClick={onCerrar} />
      <aside className="panel">
        <button className="panel__cerrar" onClick={onCerrar} aria-label="Cerrar">×</button>

        <h2 className="panel__nombre">{persona.nombres} {persona.apellidos}</h2>
        <p className="panel__relacion">{persona.nombre_relacion || '—'}</p>

        {error && <p className="mensaje-error">{error}</p>}

        {/* --- Alta contextual --- */}
        <div className="panel__seccion">
          <p className="panel__subtitulo">Añadir pariente</p>
          {!modo ? (
            <div className="acciones-rejilla">
              {VINCULOS.map((v) => (
                <button key={v.id} className="btn btn--fantasma btn--mini" onClick={() => setModo(v.id)}>
                  {v.etiqueta}
                </button>
              ))}
            </div>
          ) : (
            <form onSubmit={guardar}>
              <p style={{ fontSize: 12, color: 'var(--texto-2)', margin: '0 0 10px' }}>
                Nuevo <strong>{ROLES[modo]}</strong> de {persona.nombres}
              </p>
              <div className="form-fila">
                <label>Nombres
                  <input autoFocus value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })} />
                </label>
                <label>Apellidos
                  <input value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })} />
                </label>
              </div>
              <div className="form-fila">
                <label>Sexo
                  <select value={form.sexo} onChange={(e) => setForm({ ...form, sexo: e.target.value })}>
                    <option value="desconocido">Desconocido</option>
                    <option value="M">Masculino</option>
                    <option value="F">Femenino</option>
                    <option value="otro">Otro</option>
                  </select>
                </label>
                {(modo === 'padre' || modo === 'hijo') && (
                  <label>Tipo
                    <select value={form.tipo_relacion} onChange={(e) => setForm({ ...form, tipo_relacion: e.target.value })}>
                      <option value="biologica">Biológica</option>
                      <option value="adoptiva">Adoptiva</option>
                      <option value="padrastro_madrastra">Padrastro/madrastra</option>
                    </select>
                  </label>
                )}
              </div>
              <div className="form-fila">
                <label>Nacimiento
                  <input type="date" value={form.fecha_nacimiento} onChange={(e) => setForm({ ...form, fecha_nacimiento: e.target.value })} />
                </label>
                <label>Fallecimiento
                  <input type="date" value={form.fecha_fallecimiento} onChange={(e) => setForm({ ...form, fecha_fallecimiento: e.target.value })} />
                </label>
              </div>
              <div style={{ display: 'flex', gap: 7, marginTop: 4 }}>
                <button className="btn btn--sello btn--mini" type="submit" disabled={guardando}>
                  {guardando ? 'Guardando…' : 'Guardar'}
                </button>
                <button className="btn btn--fantasma btn--mini" type="button" onClick={() => { setModo(null); setForm(FORM_VACIO); setError('') }}>
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>

        {/* --- Vínculos existentes --- */}
        {['padre', 'pareja', 'hermano', 'hijo'].map((rol) => {
          const lista = porRol(rol)
          if (lista.length === 0) return null
          return (
            <div className="panel__seccion" key={rol}>
              <p className="panel__subtitulo">
                {rol === 'padre' ? 'Padres' : rol === 'hijo' ? 'Hijos' : rol === 'pareja' ? 'Parejas' : 'Hermanos'}
              </p>
              <div className="vinculo-lista">
                {lista.map((v) => (
                  <button key={`${rol}-${v.persona_id}`} className="vinculo-item" onClick={() => onIrA(v.persona_id)}>
                    <span>
                      {v.nombres} {v.apellidos}
                      {v.tipo_relacion === 'adoptiva' && <span className="etiqueta-adoptiva">adopción</span>}
                    </span>
                    <span className="vinculo-item__rol">{!v.vivo ? '†' : ''}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}

        {/* --- Acciones sobre la persona --- */}
        <div className="panel__seccion">
          <p className="panel__subtitulo">Ficha</p>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            {personaId !== egoId && (
              <button className="btn btn--fantasma btn--mini" onClick={() => onHacerEgo(personaId)}>
                Ver árbol desde aquí
              </button>
            )}
            <button className="btn btn--fantasma btn--mini" onClick={eliminarPersona}>
              Eliminar
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
