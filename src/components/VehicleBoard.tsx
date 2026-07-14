import type { Reservation, Vehicle } from '../types'
import { VehicleCard } from './VehicleCard'

interface Props {
  vehicles: Vehicle[]
  reservations: Reservation[]
  onSelectVehicle: (vehicle: Vehicle) => void
}

export function VehicleBoard({ vehicles, reservations, onSelectVehicle }: Props) {
  function nextReservationFor(vehicleId: string): Reservation | null {
    const now = Date.now()
    const upcoming = reservations
      .filter((r) => r.vehicle_id === vehicleId && (r.status === '예약됨' || r.status === '대여중'))
      .filter((r) => new Date(r.planned_end_at).getTime() >= now)
      .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime())
    return upcoming[0] ?? null
  }

  if (vehicles.length === 0) {
    return <p className="text-sm text-slate-400">표시할 차량이 없습니다.</p>
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {vehicles.map((vehicle) => (
        <VehicleCard
          key={vehicle.id}
          vehicle={vehicle}
          nextReservation={nextReservationFor(vehicle.id)}
          onClick={() => onSelectVehicle(vehicle)}
        />
      ))}
    </div>
  )
}
