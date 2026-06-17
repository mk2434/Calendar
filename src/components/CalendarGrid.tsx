import type { MouseEvent } from 'react'
import type { Event, EventColor } from '../types'
import type { Holiday } from '../data/holidays'

const COLOR_CLASSES: Record<EventColor, string> = {
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  orange: 'bg-orange-500',
  red: 'bg-red-500',
  purple: 'bg-purple-500',
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const MAX_VISIBLE = 3

interface CalendarGridProps {
  events: Event[]
  holidays: Record<string, Holiday>
  selectedMonth: Date
  onDayClick: (date: Date) => void
  onEventClick: (event: Event, e: MouseEvent<HTMLButtonElement>) => void
  onMonthChange: (month: Date) => void
}

function buildCalendarDays(year: number, month: number): Date[] {
  const firstOfMonth = new Date(year, month, 1)
  const lastOfMonth = new Date(year, month + 1, 0)

  // Pad to start on Sunday, end on Saturday
  const start = new Date(firstOfMonth)
  start.setDate(firstOfMonth.getDate() - firstOfMonth.getDay())

  const end = new Date(lastOfMonth)
  end.setDate(lastOfMonth.getDate() + (6 - lastOfMonth.getDay()))

  const days: Date[] = []
  const cur = new Date(start)
  while (cur <= end) {
    days.push(new Date(cur))
    cur.setDate(cur.getDate() + 1)
  }
  return days
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function eventsForDay(events: Event[], date: Date): Event[] {
  return events.filter(evt => {
    // Handle both "YYYY-MM-DD" and full ISO strings safely
    const [y, m, d] = evt.start_date.split('T')[0].split('-').map(Number)
    return isSameDay(new Date(y, m - 1, d), date)
  })
}

export function CalendarGrid({
  events,
  holidays,
  selectedMonth,
  onDayClick,
  onEventClick,
  onMonthChange,
}: CalendarGridProps) {
  const year = selectedMonth.getFullYear()
  const month = selectedMonth.getMonth()
  const today = new Date()
  const days = buildCalendarDays(year, month)

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden select-none">

      {/* Month navigation header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <button
          onClick={() => onMonthChange(new Date(year, month - 1, 1))}
          aria-label="Previous month"
          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <h2 className="text-base font-semibold text-gray-900 tracking-tight">
          {MONTHS[month]} {year}
        </h2>

        <button
          onClick={() => onMonthChange(new Date(year, month + 1, 1))}
          aria-label="Next month"
          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
        {WEEKDAYS.map(wd => (
          <div key={wd} className="py-2 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">
            {wd}
          </div>
        ))}
      </div>

      {/* Day cells — overflow-hidden on the parent clips trailing right/bottom borders */}
      <div className="grid grid-cols-7">
        {days.map((date, i) => {
          const inMonth = date.getMonth() === month
          const isToday = isSameDay(date, today)
          const dayEvents = eventsForDay(events, date)
          const visible = dayEvents.slice(0, MAX_VISIBLE)
          const overflow = dayEvents.length - MAX_VISIBLE
          const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
          const dayHoliday = holidays[dateKey]

          return (
            <div
              key={i}
              role="button"
              tabIndex={0}
              aria-label={date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              onClick={() => onDayClick(date)}
              onKeyDown={e => e.key === 'Enter' && onDayClick(date)}
              className="min-h-[100px] p-1.5 border-b border-r border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors"
            >
              {/* Day number */}
              <span
                className={[
                  'inline-flex h-7 w-7 items-center justify-center rounded-full text-sm mb-1',
                  isToday
                    ? 'bg-blue-100 text-blue-700 font-semibold'
                    : inMonth
                      ? 'text-gray-900 font-medium'
                      : 'text-gray-300',
                ].join(' ')}
              >
                {date.getDate()}
              </span>

              {/* Event pills */}
              <div className="space-y-0.5">
                {dayHoliday && (
                  <span
                    title={dayHoliday.name}
                    className="w-full text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded truncate block leading-4 italic"
                  >
                    {dayHoliday.name}
                  </span>
                )}
                {visible.map(evt => (
                  <button
                    key={evt.id}
                    onClick={e => { e.stopPropagation(); onEventClick(evt, e) }}
                    title={evt.title}
                    className={[
                      'w-full text-left text-xs text-white px-1.5 py-0.5 rounded truncate block leading-4',
                      COLOR_CLASSES[evt.color],
                    ].join(' ')}
                  >
                    {evt.title}
                  </button>
                ))}
                {overflow > 0 && (
                  <p className="text-xs text-gray-400 pl-1">+{overflow} more</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
