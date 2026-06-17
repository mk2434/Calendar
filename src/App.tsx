import { useState, useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import { useEvents } from './hooks/useEvents'
import { Header } from './components/Header'
import { CalendarGrid } from './components/CalendarGrid'
import { AgendaList } from './components/AgendaList'
import { EventModal } from './components/EventModal'
import type { Event } from './types'
import './index.css'

// Replace with Supabase auth user ID once auth is wired up
const PLACEHOLDER_USER_ID = 'anonymous'

interface PopoverState {
  event: Event
  top: number
  left: number
}

function formatTime(isoStr: string): string {
  const t = isoStr.split('T')[1]
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export default function App() {
  const { events, loading, error, refetch, addEvent, deleteEvent } = useEvents()
  const [selectedMonth, setSelectedMonth] = useState(() => new Date())
  const [modalOpen, setModalOpen] = useState(false)
  const [modalInitialDate, setModalInitialDate] = useState<Date | undefined>()
  const [popover, setPopover] = useState<PopoverState | null>(null)
  const [loaded, setLoaded] = useState(false)
  const popoverRef = useRef<HTMLDivElement>(null)

  // Trigger fade-in after the first successful fetch
  useEffect(() => {
    if (!loading && !loaded) setLoaded(true)
  }, [loading, loaded])

  // Close popover on outside click
  useEffect(() => {
    if (!popover) return
    function onDown(e: globalThis.MouseEvent) {
      if (!popoverRef.current?.contains(e.target as Node)) setPopover(null)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [popover])

  function openModal(date?: Date) {
    setModalInitialDate(date)
    setModalOpen(true)
    setPopover(null)
  }

  function handleEventClick(event: Event, e: MouseEvent<HTMLButtonElement>) {
    const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect()
    const top = rect.bottom + window.scrollY + 6
    const left = Math.min(rect.left + window.scrollX, window.innerWidth - 240 - 16)
    setPopover({ event, top, left })
  }

  async function handleDelete(id: string) {
    await deleteEvent(id)
    setPopover(null)
  }

  const contentOpacity = !loaded
    ? 'opacity-0'
    : loading
      ? 'opacity-60'
      : 'opacity-100'

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header loading={loading} onAddEvent={() => openModal()} onRefresh={refetch} />

      {/* Thin loading bar */}
      <div className={`h-0.5 bg-blue-400 transition-opacity duration-300 ${loading ? 'opacity-100' : 'opacity-0'}`}>
        <div className="h-full bg-blue-500 animate-pulse" />
      </div>

      {/* Error banner */}
      {error && (
        <div className="mx-4 mt-3 px-4 py-2.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Main content — fades in after first load, dims while refetching */}
      <main className={`flex-1 p-4 md:p-6 transition-opacity duration-500 ${contentOpacity}`}>

        {/* Calendar grid — desktop (≥768px) */}
        <div className="hidden md:block">
          <CalendarGrid
            events={events}
            selectedMonth={selectedMonth}
            onDayClick={openModal}
            onEventClick={handleEventClick}
            onMonthChange={setSelectedMonth}
          />
        </div>

        {/* Agenda list — mobile (<768px) */}
        <div className="md:hidden">
          <AgendaList events={events} onDelete={handleDelete} />
        </div>

      </main>

      {/* Add / edit modal */}
      <EventModal
        open={modalOpen}
        initialDate={modalInitialDate}
        userId={PLACEHOLDER_USER_ID}
        onSave={addEvent}
        onClose={() => setModalOpen(false)}
      />

      {/* Event detail popover */}
      {popover && (
        <div
          ref={popoverRef}
          style={{ top: popover.top, left: popover.left }}
          className="fixed z-40 w-56 bg-white rounded-xl border border-gray-200 shadow-lg p-3"
        >
          <p className="text-sm font-semibold text-gray-900 truncate pr-2">
            {popover.event.title}
          </p>

          {popover.event.start_date.includes('T') && (
            <p className="text-xs text-gray-400 mt-0.5">
              {formatTime(popover.event.start_date)}
              {popover.event.end_date && ` – ${formatTime(popover.event.end_date)}`}
            </p>
          )}

          <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
            <button
              onClick={() => handleDelete(popover.event.id)}
              className="text-xs font-medium text-red-500 hover:text-red-700 transition-colors"
            >
              Delete
            </button>
            <button
              onClick={() => setPopover(null)}
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
