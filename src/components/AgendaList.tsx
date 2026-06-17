import type { Event, EventColor } from '../types'

const COLOR_DOT: Record<EventColor, string> = {
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  orange: 'bg-orange-500',
  red: 'bg-red-500',
  purple: 'bg-purple-500',
}

interface AgendaListProps {
  events: Event[]
  onDelete: (id: string) => void
}

function formatDateHeader(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

function formatTime(isoStr: string): string {
  const timePart = isoStr.split('T')[1]
  if (!timePart) return ''
  const [h, m] = timePart.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export function AgendaList({ events, onDelete }: AgendaListProps) {
  const todayMidnight = new Date()
  todayMidnight.setHours(0, 0, 0, 0)

  const upcoming = events.filter(evt => {
    const [y, m, d] = evt.start_date.split('T')[0].split('-').map(Number)
    return new Date(y, m - 1, d) >= todayMidnight
  })

  const grouped = upcoming.reduce<Record<string, Event[]>>((acc, evt) => {
    const key = evt.start_date.split('T')[0]
    ;(acc[key] ??= []).push(evt)
    return acc
  }, {})

  const sortedDates = Object.keys(grouped).sort()

  if (sortedDates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400">
        <svg
          className="w-12 h-12 mb-3 opacity-40"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
          />
        </svg>
        <p className="text-sm">No upcoming events</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {sortedDates.map(dateKey => (
        <section key={dateKey}>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
            {formatDateHeader(dateKey)}
          </h3>

          <div className="space-y-2">
            {grouped[dateKey].map(evt => (
              <div
                key={evt.id}
                className="flex items-center gap-3 bg-white rounded-lg border border-gray-200 px-4 py-3 group"
              >
                <span
                  className={`flex-shrink-0 w-2.5 h-2.5 rounded-full ${COLOR_DOT[evt.color]}`}
                  aria-hidden="true"
                />

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{evt.title}</p>
                  {evt.start_date.includes('T') && (
                    <p className="text-xs text-gray-400 mt-0.5">{formatTime(evt.start_date)}</p>
                  )}
                </div>

                <button
                  onClick={() => onDelete(evt.id)}
                  aria-label={`Delete ${evt.title}`}
                  className="flex-shrink-0 p-1.5 rounded-md text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
