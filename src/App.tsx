import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { ensureSeeded } from './db'
import BottomNav from './components/BottomNav'

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    ensureSeeded().then(() => setReady(true))
  }, [])

  if (!ready) {
    return (
      <div className="flex h-dvh items-center justify-center bg-white text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        Carregando...
      </div>
    )
  }

  return (
    <div className="flex h-dvh flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
