import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient.js'

const TIPOS = [
  { value: 'biologica', label: 'Biológica' },
  { value: 'adoptiva', label: 'Adoptiva' },
  { value: 'padrastro_madrastra', label: 'Padrastro / madrastra' },
]

export default function Filiaciones() {
  const [personas, setPersonas] = useState([])
  const [filiaciones, setFiliaciones] = useState([])
  const [padre, setPadre] = useState('')
  const [hijo, setHijo] = useState('')
  const [tipo, setTipo] = useState('biologica')
  const [error, setError] = useState('')

  async function cargar() {
    const [{ data: pers, error: e1 }, { data: fil, error: e2 }] = await Promise.all([
      supabase.from('person').select('id, nombres, apellidos').order('apellidos'),
      supabase
        .from('parent_child')
        .select('id, tipo_relacion, padre_madre_id, hijo_id')
        .order('created_at', { ascending: false }),
    ])
    if (e1 || e2) setError((e1 || e2).message)
    setPersonas(pers || [])
    setFiliaciones(fil || [])
  }

  useEffect(() => {
    cargar()
  }, [])

  function nombreDe(id) {
    const p = personas.find((x) => x.id === id)
    return p ? `${p.nombres} ${p.apellidos}` : '—'
  }

  async function crear(e) {
    e.preventDefault()
    setError('')
    if (!padre || !hijo) {
      setError('Selecciona ambas personas.')
      return
    }
    if (padre === hijo) {
      setError('Una persona no puede ser su propio padre/madre.')
      return
    }
    const { error } = await supabase.from('parent_child').insert({
      padre_madre_id: padre,
      hijo_id: hijo,
      tipo_relacion: tipo,
    })
    if (error) {
      // los triggers de anti-ciclo y máx. 2 padres devuelven el mensaje aquí
      setError(error.message)
      return
    }
    setPadre('')
    setHijo('')
    cargar()
  }

  async function eliminar(id) {
    const { error } = await supabase.from('parent_child').delete().eq('id', id)
    if (error) setError(error.message)
    else cargar()
  }

  return (
    <section>
      <h2 className="seccion__titulo">Filiaciones</h2>
      <p className="seccion__ayuda">
        Enlace padre/madre → hijo. El tipo (biológica/adoptiva/padrastro) determina cómo se nombra la relación después.
      </p>

      {error && <p className="mensaje-error">{error}</p>}

      <form onSubmit={crear}>
        <div className="form-fila">
          <label>
            Padre / madre
            <select value={padre} onChange={(e) => setPadre(e.target.value)}>
              <option value="">Selecciona…</option>
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombres} {p.apellidos}
                </option>
              ))}
            </select>
          </label>
          <label>
            Hijo / hija
            <select value={hijo} onChange={(e) => setHijo(e.target.value)}>
              <option value="">Selecciona…</option>
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombres} {p.apellidos}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tipo de relación
            <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
              {TIPOS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button className="btn btn--sello" type="submit">
          Registrar filiación
        </button>
      </form>

      {filiaciones.length === 0 ? (
        <p className="vacio">Aún no hay filiaciones registradas.</p>
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Padre / madre</th>
              <th>Hijo / hija</th>
              <th>Tipo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filiaciones.map((f) => (
              <tr key={f.id}>
                <td>{nombreDe(f.padre_madre_id)}</td>
                <td>{nombreDe(f.hijo_id)}</td>
                <td>{TIPOS.find((t) => t.value === f.tipo_relacion)?.label || f.tipo_relacion}</td>
                <td>
                  <button className="btn btn--fantasma" onClick={() => eliminar(f.id)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
