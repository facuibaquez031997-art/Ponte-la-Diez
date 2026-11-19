import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ChatThread from '../../components/stitch/ChatThread'
import ConversacionItem from '../../components/stitch/ConversacionItem'
import { useAuth } from '../../hooks/useAuth'
import { useConversaciones } from '../../hooks/useConversaciones'
import { chatSubtitle, chatTitle } from '../../utils/chat'

const containerClass = 'mx-auto w-full max-w-[1280px] px-4 md:px-8 lg:px-12'

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

const MensajesPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { conversaciones, loading, error, reload } = useConversaciones()

  const [search, setSearch] = useState('')

  const goToList = useCallback(() => navigate('/mensajes'), [navigate])

  const visibles = useMemo(() => {
    const needle = normalize(search)
    if (!user || !needle) return conversaciones
    return conversaciones.filter((c) =>
      normalize(`${chatTitle(c, user.rol)} ${chatSubtitle(c, user.rol)}`).includes(needle)
    )
  }, [conversaciones, search, user])

  if (!user) return null
  const unread = conversaciones.reduce((total, c) => total + c.noLeidos, 0)

  return (
    // The page fits the viewport below the 4rem navbar, so only the chat scrolls.
    <main className="h-[calc(100dvh-4rem)] w-full overflow-hidden bg-background">
      <section className={`${containerClass} h-full py-4`}>
        <h1 className="sr-only">Mensajes</h1>

        <div className="grid h-full w-full grid-cols-1 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-2xl bg-surface-container-lowest shadow-xl lg:grid-cols-12">
          <aside
            className={`min-h-0 flex-col bg-surface-container-low lg:col-span-4 ${id ? 'hidden lg:flex' : 'flex'}`}
          >
            <div className="flex items-center justify-between bg-surface-container-lowest p-4">
              <h2 className="font-display text-headline-sm uppercase tracking-wide text-primary-container">
                Conversaciones
              </h2>
              {unread > 0 && (
                <span className="rounded-full bg-secondary-container px-2 py-0.5 font-display text-eyebrow-badge text-on-secondary-container">
                  {unread} {unread === 1 ? 'nuevo' : 'nuevos'}
                </span>
              )}
            </div>

            <div className="bg-surface-container-lowest px-3 pb-3">
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant"
                >
                  search
                </span>
                <input
                  type="search"
                  aria-label="Buscar conversaciones"
                  placeholder="Buscar"
                  autoComplete="off"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl bg-surface-container-low py-2 pl-9 pr-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-secondary-container"
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-1">
              {error && (
                <p
                  role="alert"
                  className="m-2 rounded-xl bg-error-container px-4 py-3 text-sm text-on-error-container"
                >
                  {error}
                </p>
              )}
              {loading && (
                <p className="p-4 text-sm text-on-surface-variant">Cargando tus mensajes...</p>
              )}
              {!loading && !error && conversaciones.length === 0 && (
                <p className="p-4 text-sm text-on-surface-variant">
                  {user.rol === 'PLAYER'
                    ? 'Todavía no escribiste a ningún dueño. Podés consultar desde una cancha o desde tus reservas.'
                    : 'Todavía no recibiste mensajes de jugadores.'}
                </p>
              )}
              {!loading && !error && conversaciones.length > 0 && visibles.length === 0 && (
                <p className="p-4 text-sm text-on-surface-variant">
                  No encontramos conversaciones con ese nombre.
                </p>
              )}
              {visibles.map((conversacion) => (
                <ConversacionItem
                  key={conversacion.id}
                  conversacion={conversacion}
                  rol={user.rol}
                  active={conversacion.id === id}
                  onSelect={(selected) => navigate(`/mensajes/${selected}`)}
                />
              ))}
            </div>
          </aside>

          <div className={`lg:col-span-8 ${id ? 'flex' : 'hidden lg:flex'}`}>
            {id ? (
              <ChatThread key={id} id={id} rol={user.rol} onChanged={reload} onBack={goToList} />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 bg-surface-bright p-8 text-center text-on-surface-variant">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[48px] text-secondary"
                >
                  forum
                </span>
                <p className="text-sm">Elegí una conversación para leerla.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default MensajesPage
