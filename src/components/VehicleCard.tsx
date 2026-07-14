import type { Reservation, Vehicle } from '../types'
import { vehicleStatusStyle, formatDateTime } from '../utils/format'

interface Props {
  vehicle: Vehicle
  nextReservation: Reservation | null
  onClick: () => void
}

export function VehicleCard({ vehicle, nextReservation, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="text-left rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:border-slate-300 transition-all"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-semibold text-slate-900">{vehicle.plate_number}</div>
          <div className="text-sm text-slate-500">
            {vehicle.model} · {vehicle.year}
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium ${vehicleStatusStyle[vehicle.status]}`}
        >
          {vehicle.status}
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-slate-500">
        <div>
          <dt className="inline text-slate-400">정원 </dt>
          <dd className="inline">{vehicle.capacity ?? '-'}인승</dd>
        </div>
        <div>
          <dt className="inline text-slate-400">연료 </dt>
          <dd className="inline">{vehicle.fuel_type ?? '-'}</dd>
        </div>
        <div className="col-span-2">
          <dt className="inline text-slate-400">관리부서 </dt>
          <dd className="inline">{vehicle.department ?? '-'}</dd>
        </div>
        <div className="col-span-2">
          <dt className="inline text-slate-400">주차위치 </dt>
          <dd className="inline">{vehicle.parking_location ?? '-'}</dd>
        </div>
      </dl>

      {nextReservation && (
        <div className="mt-3 rounded-lg bg-slate-50 px-2 py-1.5 text-xs text-slate-600">
          다음 예약: {formatDateTime(nextReservation.start_at)} ~ {formatDateTime(nextReservation.planned_end_at)}
          <span className="text-slate-400"> ({nextReservation.reserver_name})</span>
        </div>
      )}
    </button>
  )
}
