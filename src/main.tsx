import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import Home from './pages/Home.tsx'
import Exercises from './pages/Exercises.tsx'
import Workouts from './pages/Workouts.tsx'
import WorkoutEditor from './pages/WorkoutEditor.tsx'
import SessionLogger from './pages/SessionLogger.tsx'
import History from './pages/History.tsx'
import SessionDetail from './pages/SessionDetail.tsx'
import Account from './pages/Account.tsx'
import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="/" element={<Home />} />
          <Route path="/exercicios" element={<Exercises />} />
          <Route path="/treinos" element={<Workouts />} />
          <Route path="/treinos/novo" element={<WorkoutEditor />} />
          <Route path="/treinos/:id/editar" element={<WorkoutEditor />} />
          <Route path="/treinos/:id/iniciar" element={<SessionLogger />} />
          <Route path="/sessao/livre" element={<SessionLogger />} />
          <Route path="/historico" element={<History />} />
          <Route path="/historico/:id" element={<SessionDetail />} />
          <Route path="/conta" element={<Account />} />
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>,
)
