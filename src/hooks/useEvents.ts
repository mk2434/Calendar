import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Event } from '../types'

type NewEvent = Omit<Event, 'id' | 'created_at'>

interface UseEventsReturn {
  events: Event[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  addEvent: (event: NewEvent) => Promise<void>
  deleteEvent: (id: string) => Promise<void>
}

export function useEvents(): UseEventsReturn {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEvents = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: sbError } = await supabase
        .from('events')
        .select('*')
        .order('start_date', { ascending: true })

      if (sbError) throw sbError
      setEvents(data as Event[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch events')
    } finally {
      setLoading(false)
    }
  }, [])

  const addEvent = useCallback(async (event: NewEvent) => {
    setError(null)
    try {
      const { error: sbError } = await supabase.from('events').insert(event)
      if (sbError) throw sbError
      await fetchEvents()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add event')
      throw err
    }
  }, [fetchEvents])

  const deleteEvent = useCallback(async (id: string) => {
    setError(null)
    try {
      const { error: sbError } = await supabase.from('events').delete().eq('id', id)
      if (sbError) throw sbError
      setEvents(prev => prev.filter(e => e.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event')
      throw err
    }
  }, [])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  return { events, loading, error, refetch: fetchEvents, addEvent, deleteEvent }
}
