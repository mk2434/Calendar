import { useState, useEffect, useRef } from 'react'
import type { Event, EventColor } from '../types'

type NewEvent = Omit<Event, 'id' | 'created_at'>

const COLORS: EventColor[] = ['blue', 'green', 'orange', 'red', 'purple']

const COLOR_BG: Record<EventColor, string> = {
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  orange: 'bg-orange-500',
  red: 'bg-red-500',
  purple: 'bg-purple-500',
}

const COLOR_RING: Record<EventColor, string> = {
  blue: 'ring-blue-400',
  green: 'ring-green-400',
  orange: 'ring-orange-400',
  red: 'ring-red-400',
  purple: 'ring-purple-400',
}

interface EventModalProps {
  open: boolean
  initialDate?: Date
  userId: string
  onSave: (event: NewEvent) => Promise<void>
  onClose: () => void
}

interface FormState {
  title: string
  date: string
  startTime: string
  endTime: string
  color: EventColor
}

interface FormErrors {
  title?: string
  date?: string
}

function toDateInput(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const EMPTY_FORM: FormState = {
  title: '',
  date: '',
  startTime: '',
  endTime: '',
  color: 'blue',
}

export function EventModal({ open, initialDate, userId, onSave, onClose }: EventModalProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setForm({ ...EMPTY_FORM, date: initialDate ? toDateInput(initialDate) : '' })
    setErrors({})
    setSaving(false)
    requestAnimationFrame(() => titleRef.current?.focus())
  }, [open, initialDate])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  function patch<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
    if (key === 'title' || key === 'date') {
      setErrors(prev => ({ ...prev, [key]: undefined }))
    }
  }

  async function handleSave() {
    const errs: FormErrors = {}
    if (!form.title.trim()) errs.title = 'Title is required'
    if (!form.date) errs.date = 'Date is required'
    if (Object.keys(errs).length) { setErrors(errs); return }

    const time = form.startTime || '00:00'
    const startIso = `${form.date}T${time}:00`
    const endIso = form.endTime ? `${form.date}T${form.endTime}:00` : null

    setSaving(true)
    try {
      await onSave({
        title: form.title.trim(),
        description: null,
        start_date: startIso,
        end_date: endIso,
        color: form.color,
        created_by: userId,
      })
      onClose()
    } catch {
      // error surfaced by the hook; keep modal open
    } finally {
      setSaving(false)
    }
  }

  const inputBase =
    'w-full rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
      aria-label="Add event"
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-gray-900 mb-5">Add Event</h2>

        {/* Title */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <input
            ref={titleRef}
            type="text"
            value={form.title}
            onChange={e => patch('title', e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleSave() }}
            placeholder="Event title"
            className={`${inputBase} ${errors.title ? 'border-red-400' : 'border-gray-300'}`}
          />
          {errors.title && (
            <p className="text-xs text-red-500 mt-1" role="alert">{errors.title}</p>
          )}
        </div>

        {/* Date */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <input
            type="date"
            value={form.date}
            onChange={e => patch('date', e.target.value)}
            className={`${inputBase} ${errors.date ? 'border-red-400' : 'border-gray-300'}`}
          />
          {errors.date && (
            <p className="text-xs text-red-500 mt-1" role="alert">{errors.date}</p>
          )}
        </div>

        {/* Time range */}
        <div className="mb-5 grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start time</label>
            <input
              type="time"
              value={form.startTime}
              onChange={e => patch('startTime', e.target.value)}
              className={`${inputBase} border-gray-300`}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End time</label>
            <input
              type="time"
              value={form.endTime}
              onChange={e => patch('endTime', e.target.value)}
              className={`${inputBase} border-gray-300`}
            />
          </div>
        </div>

        {/* Color selector */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-2">Color</p>
          <div className="flex gap-3" role="group" aria-label="Event color">
            {COLORS.map(c => (
              <button
                key={c}
                type="button"
                aria-label={c}
                aria-pressed={form.color === c}
                onClick={() => patch('color', c)}
                className={[
                  'w-8 h-8 rounded-full transition-all',
                  COLOR_BG[c],
                  form.color === c
                    ? `scale-125 ring-2 ring-offset-2 ${COLOR_RING[c]}`
                    : 'hover:scale-110 opacity-70 hover:opacity-100',
                ].join(' ')}
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
          >
            {saving && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            )}
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
