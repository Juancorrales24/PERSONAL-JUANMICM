import { useState } from 'react'
import Personas from './components/Personas.jsx'
import Uniones from './components/Uniones.jsx'
import Filiaciones from './components/Filiaciones.jsx'
import Calculadora from './components/Calculadora.jsx'

const SECCIONES = [
  { id: 'personas', label: 'Personas' },
  { id: 'uniones', label: 'Uniones' },
  { id: 'filiaciones', label: 'Filiaciones' },
  { id: 'calculadora', label: 'Parentesco' },
]

export default function App() {
  const [seccion, setSeccion] = useState('personas')

  return (
    <div className="app">
      <header className="encabezado">
        <p className="encabezado__eyebrow">Archivo genealógico &middot; privado</p>
        <h1 className="encabezado__titulo">Registro de familia</h1>
        <p className="encabezado__sub">personas · uniones · filiaciones · cálculo de parentesco</p>
      </header>

      <nav className="folios" role="tablist" aria-label="Secciones">
        {SECCIONES.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={seccion === s.id}
            className="folio-tab"
            onClick={() => setSeccion(s.id)}
          >
            {s.label}
          </button>
        ))}
      </nav>

      <main className="lienzo">
        {seccion === 'personas' && <Personas />}
        {seccion === 'uniones' && <Uniones />}
        {seccion === 'filiaciones' && <Filiaciones />}
        {seccion === 'calculadora' && <Calculadora />}
      </main>
    </div>
  )
}
