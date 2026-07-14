import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import type { Vehicle } from '../types'

export function useVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .order('plate_number', { ascending: true })

      if (!active) return
      if (error) setError(error.message)
      else setVehicles(data as Vehicle[])
      setLoading(false)
    }

    load()

    const channel = supabase
      .channel('vehicles-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vehicles' }, () => {
        load()
      })
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [])

  return { vehicles, loading, error }
}
