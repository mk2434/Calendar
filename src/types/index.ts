export type EventColor = 'blue' | 'green' | 'orange' | 'red' | 'purple'

export interface Event {
  id: string
  title: string
  description: string | null
  start_date: string
  end_date: string | null
  color: EventColor
  created_by: string
  created_at: string
}
