import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient.js'

const VACIO = {
  nombres: '',
  apellidos: '',
  sexo: 'desconocido',
  fecha_nacimiento: '',
  fecha_fallecimiento: '',
  vivo: true,
  notas: '',
}

export default function Personas() {
  const [personas, setPersonas] = useState([])
  const [form, setForm] = useState(VACIO)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function cargar() {
    const { data, error } = await supabase
      .from('person')
      .select('*')
      .order('apellidos', { ascending: true })
    if (error) setError(error.message)
    else setPersonas(data)
  }

  useEffect(() => {
    cargar()
  }, [])

  function actualizarCampo(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
  }

  async function crear(e) {
    e.preventDefault()
    setError('')
    if (!form.nombres.trim() || !form.apellidos.trim()) {
      setError('Nombres y apellidos son obligatorios.')
      return
    }
    setCargando(true)
    const payload = {
      nombres: form.nombres.trim(),
      apellidos: form.apellidos.trim(),
      sexo: form.sexo,
      fecha_nacimiento: form.fecha_nacimiento || null,
      fecha_fallecimiento: form.fecha_fallecimiento || null,
      vivo: form.fecha_fallecimiento ? false : form.vivo,
      notas: form.notas || null,
    }
    const { error } = await supabase.from('person').insert(payload)
    setCargando(false)
    if (error) {
      setError(error.message)
      return
    }
    setForm(VACIO)
    cargar()
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar esta persona? Se eliminan también sus uniones y filiaciones asociadas.')) return
    const { error } = await supabase.from('person').delete().eq('id', id)
    if (error) setError(error.message)
    else cargar()
  }

  return (
    <section>
      <h2 className="seccion__titulo">Personas</h2>
      <p className="seccion__ayuda">Cada ficha es un nodo del árbol. Nombre, sexo y fechas alimentan el cálculo de parentesco.</p>

      {error && <p className="mensaje-error">{error}</p>}

      <form onSubmit={crear}>
        <div className="form-fila">
          <label>
            Nombres
            <input value={form.nombres} onChange={(e) => actualizarCampo('nombres', e.target.value)} />
          </label>
          <label>
            Apellidos
            <input value={form.apellidos} onChange={(e) => actualizarCampo('apellidos', e.target.value)} />
          </label>
          <label>
            Sexo
            <select value={form.sexo} onChange={(e) => actualizarCampo('sexo', e.target.value)}>
              <option value="desconocido">Desconocido</option>
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
              <option value="otro">Otro</option>
            </select>
          </label>
          <label>
            Fecha de nacimiento
            <input type="date" value={form.fecha_nacimiento} onChange={(e) => actualizarCampo('fecha_nacimiento', e.target.value)} />
          </label>
          <label>
            Fecha de fallecimiento
            <input type="date" value={form.fecha_fallecimiento} onChange={(e) => actualizarCampo('fecha_fallecimiento', e.target.value)} />
          </label>
        </div>
        <div className="form-fila">
          <label style={{ gridColumn: '1 / -1' }}>
            Notas / fuente
            <input value={form.notas} onChange={(e) => actualizarCampo('notas', e.target.value)} placeholder="ej. según registro civil, o según tradición oral" />
          </label>
        </div>
        <button className="btn btn--sello" disabled={cargando} type="submit">
          {cargando ? 'Guardando…' : 'Añadir persona'}
        </button>
      </form>

      {personas.length === 0 ? (
        <p className="vacio">Aún no hay personas registradas.</p>
      ) : (
        <div className="fichas">
          {personas.map((p) => (
            <article key={p.id} className="ficha">
              <span className={`ficha__estado ${!p.vivo ? 'ficha__estado--fallecido' : ''}`}>
                {p.vivo ? 'vivo' : 'fallecido'}
              </span>
              <h3 className="ficha__nombre">
                {p.nombres} {p.apellidos}
              </h3>
              <div className="ficha__meta">
                <span>{p.sexo}</span>
                {p.fecha_nacimiento && <span>n. {p.fecha_nacimiento}</span>}
                {p.fecha_fallecimiento && <span>† {p.fecha_fallecimiento}</span>}
              </div>
              <button className="btn btn--fantasma" style={{ marginTop: 12 }} onClick={() => eliminar(p.id)}>
                Eliminar
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
