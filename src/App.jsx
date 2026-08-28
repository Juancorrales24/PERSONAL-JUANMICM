import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient.js'
import Acceso from './components/Acceso.jsx'
import Arranque from './components/Arranque.jsx'
import Arbol from './components/Arbol.jsx'
import Parentesco from './components/Parentesco.jsx'
import Listado from './components/Listado.jsx'

const CLAVE_EGO = 'genealogia:ego'

const SECCIONES = [
  { id: 'arbol', label: 'Árbol' },
  { id: 'parentesco', label: 'Parentesco' },
  { id: 'listado', label: 'Todas' },
]

export default function App() {
  const [sesion, setSesion] = useState(undefined)
  const [egoId, setEgoId] = useState(() => localStorage.getItem(CLAVE_EGO) || null)
  const [egoNombre, setEgoNombre] = useState('')
  const [seccion, setSeccion] = useState('arbol')
  const [verificandoEgo, setVerificandoEgo] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSesion(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSesion(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  // valida que el ego guardado siga existiendo en la base
  useEffect(() => {
    if (!sesion) return
    if (!egoId) { setVerificandoEgo(false); return }
    setVerificandoEgo(true)
    supabase.from('person').select('id, nombres, apellidos').eq('id', egoId).maybeSingle()
      .then(({ data }) => {
        if (!data) {
          localStorage.removeItem(CLAVE_EGO)
          setEgoId(null)
        } else {
          setEgoNombre(`${data.nombres} ${data.apellidos}`)
        }
        setVerificandoEgo(false)
      })
  }, [sesion, egoId])

  function definirEgo(id) {
    localStorage.setItem(CLAVE_EGO, id)
    setEgoId(id)
  }

  function cambiarReferencia() {
    localStorage.removeItem(CLAVE_EGO)
    setEgoId(null)
  }

  if (sesion === undefined) return <div className="cargando-app">Cargando…</div>
  if (!sesion) return <Acceso />

  return (
    <div className="app">
      <header className="barra">
        <div className="barra__marca">
          <h1 className="barra__titulo">Registro de familia</h1>
          {egoId && egoNombre && <span className="barra__ego">desde {egoNombre}</span>}
        </div>
        <div className="barra__acciones">
          {egoId && <button className="barra__btn" onClick={cambiarReferencia}>Cambiar referencia</button>}
          <button className="barra__btn" onClick={() => supabase.auth.signOut()}>Salir</button>
        </div>
      </header>

      {verificandoEgo ? (
        <main className="lienzo"><p className="vacio">Cargando…</p></main>
      ) : !egoId ? (
        <main className="lienzo"><Arranque onListo={definirEgo} /></main>
      ) : (
        <>
          <nav className="folios" role="tablist" aria-label="Secciones">
            {SECCIONES.map((s) => (
              <button key={s.id} role="tab" aria-selected={seccion === s.id}
                className="folio-tab" onClick={() => setSeccion(s.id)}>
                {s.label}
              </button>
            ))}
          </nav>
          <main className="lienzo">
            {seccion === 'arbol' && <Arbol egoId={egoId} onCambiarEgo={definirEgo} />}
            {seccion === 'parentesco' && <Parentesco egoId={egoId} />}
            {seccion === 'listado' && <Listado egoId={egoId} onCambiarEgo={definirEgo} />}
          </main>
        </>
      )}
    </div>
  )
}
