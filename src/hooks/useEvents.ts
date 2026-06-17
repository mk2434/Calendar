import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Event } from '../types'

export function useEvents() {
  const [events, setEvents] = useState<Record<string, Event[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEvents = useCallback(async () => {
    setLoading(true)
    setError(null)
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('start_date')

    if (error) {
      setError(error.message)
    } else {
      const grouped: Record<string, Event[]> = {}
      ;(data ?? []).forEach(ev => {
        const day = ev.start_date.split('T')[0]
        if (!grouped[day]) grouped[day] = []
        grouped[day].push(ev)
      })
      setEvents(grouped)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchEvents()

    const channel = supabase
      .channel('events-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, fetchEvents)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [fetchEvents])

  const addEvent = async (event: Omit<Event, 'id' | 'created_at'>) => {
    const { error } = await supabase.from('events').insert([event])
    if (error) throw new Error(error.message)
  }

  const deleteEvent = async (id: string) => {
    const { error } = await supabase.from('events').delete().eq('id', id)
    if (error) throw new Error(error.message)
  }

  return { events, loading, error, addEvent, deleteEvent, refetch: fetchEvents }
}