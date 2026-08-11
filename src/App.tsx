import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { ensureSeeded } from './db'
import BottomNav from './components/BottomNav'

export default function App() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let active = true
    ensureSeeded().then(
      () => active && setStatus('ready'),
      (error) => {
        console.error('Falha ao preparar o banco local', error)
        if (active) setStatus('error')
      },
    )
    return () => {
      active = false
    }
  }, [])

  if (status === 'error') {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-3 bg-slate-50 px-8 text-center dark:bg-slate-950">
        <p className="font-semibold text-slate-800 dark:text-slate-200">
          Não foi possível abrir seus dados
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          O navegador bloqueou o armazenamento local. Saia da navegação anônima ou libere o
          armazenamento para este site e tente de novo.
        </p>
        <button
          onClick={() => location.reload()}
          className="mt-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white dark:bg-blue-500"
        >
          Tentar de novo
        </button>
      </div>
    )
  }

  if (status === 'loading') {
    return (
      <div className="flex h-dvh items-center justify-center bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        Carregando...
      </div>
    )
  }

  return (
    <div className="flex h-dvh flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="flex-1 overflow-y-auto pb-24">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
