import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import type { Reservation } from '../types'

export function useReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .order('start_at', { ascending: false })

      if (!active) return
      if (error) setError(error.message)
      else setReservations(data as Reservation[])
      setLoading(false)
    }

    load()

    const channel = supabase
      .channel('reservations-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reservations' }, () => {
        load()
      })
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [])

  return { reservations, loading, error }
}
