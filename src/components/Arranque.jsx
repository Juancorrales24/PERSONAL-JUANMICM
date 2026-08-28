import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient.js'

export default function Arranque({ onListo }) {
  const [personas, setPersonas] = useState([])
  const [form, setForm] = useState({ nombres: '', apellidos: '', sexo: 'desconocido', fecha_nacimiento: '' })
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    supabase.from('person').select('id, nombres, apellidos').order('apellidos').then(({ data, error }) => {
      if (error) setError(error.message)
      else setPersonas(data || [])
    })
  }, [])

  async function crear(e) {
    e.preventDefault()
    setError('')
    if (!form.nombres.trim() || !form.apellidos.trim()) {
      setError('Nombres y apellidos son obligatorios.')
      return
    }
    setGuardando(true)
    const { data, error } = await supabase
      .from('person')
      .insert({
        nombres: form.nombres.trim(),
        apellidos: form.apellidos.trim(),
        sexo: form.sexo,
        fecha_nacimiento: form.fecha_nacimiento || null,
      })
      .select('id')
      .single()
    setGuardando(false)
    if (error) { setError(error.message); return }
    onListo(data.id)
  }

  return (
    <div className="arranque">
      <h2 className="arranque__titulo">¿Quién eres en este archivo?</h2>
      <p className="arranque__texto">
        Todo el árbol se calcula desde esta persona. Puedes cambiarla luego en cualquier momento.
      </p>

      {error && <p className="mensaje-error">{error}</p>}

      {personas.length > 0 && (
        <div style={{ marginBottom: 26 }}>
          <p className="panel__subtitulo">Ya registradas</p>
          <div className="vinculo-lista">
            {personas.map((p) => (
              <button key={p.id} className="vinculo-item" onClick={() => onListo(p.id)}>
                <span>{p.nombres} {p.apellidos}</span>
                <span className="vinculo-item__rol">soy yo</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={crear}>
        <p className="panel__subtitulo">{personas.length > 0 ? 'O registra una nueva' : 'Empieza contigo'}</p>
        <div className="form-fila">
          <label>Nombres
            <input value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })} />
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
          <label>Fecha de nacimiento
            <input type="date" value={form.fecha_nacimiento} onChange={(e) => setForm({ ...form, fecha_nacimiento: e.target.value })} />
          </label>
        </div>
        <button className="btn btn--sello" type="submit" disabled={guardando} style={{ marginTop: 6 }}>
          {guardando ? 'Guardando…' : 'Continuar'}
        </button>
      </form>
    </div>
  )
}
