import type { Reservation, Vehicle } from '../types'
import { formatDateTime, reservationStatusStyle, vehicleStatusStyle } from '../utils/format'

interface Props {
  vehicle: Vehicle
  reservations: Reservation[]
  onClose: () => void
  onReserve: () => void
}

export function VehicleDetailModal({ vehicle, reservations, onClose, onReserve }: Props) {
  const related = reservations
    .filter((r) => r.vehicle_id === vehicle.id)
    .sort((a, b) => new Date(b.start_at).getTime() - new Date(a.start_at).getTime())

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{vehicle.plate_number}</h3>
            <p className="text-sm text-slate-500">
              {vehicle.model} · {vehicle.year} · {vehicle.color}
            </p>
          </div>
          <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${vehicleStatusStyle[vehicle.status]}`}>
            {vehicle.status}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm text-slate-600">
          <div><dt className="text-slate-400">정원</dt><dd>{vehicle.capacity ?? '-'}인승</dd></div>
          <div><dt className="text-slate-400">연료</dt><dd>{vehicle.fuel_type ?? '-'}</dd></div>
          <div><dt className="text-slate-400">관리부서</dt><dd>{vehicle.department ?? '-'}</dd></div>
          <div><dt className="text-slate-400">주차위치</dt><dd>{vehicle.parking_location ?? '-'}</dd></div>
          {vehicle.note && (
            <div className="col-span-2"><dt className="text-slate-400">비고</dt><dd>{vehicle.note}</dd></div>
          )}
        </dl>

        <button
          onClick={onReserve}
          disabled={vehicle.status === '정비중'}
          className="mt-4 w-full rounded-lg bg-slate-900 py-2 text-sm font-medium text-white disabled:bg-slate-300"
        >
          {vehicle.status === '정비중' ? '정비중인 차량입니다' : '이 차량 예약하기'}
        </button>

        <h4 className="mt-5 mb-2 text-sm font-semibold text-slate-700">예약 현황 · 이력</h4>
        {related.length === 0 ? (
          <p className="text-sm text-slate-400">예약 이력이 없습니다.</p>
        ) : (
          <ul className="space-y-2">
            {related.map((r) => (
              <li key={r.id} className="rounded-lg border border-slate-100 p-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-700">{r.reserver_name} · {r.department ?? '-'}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-xs ${reservationStatusStyle[r.status]}`}>
                    {r.status}
                  </span>
                </div>
                <div className="text-slate-500">
                  {formatDateTime(r.start_at)} ~ {formatDateTime(r.planned_end_at)}
                  {r.actual_end_at && <> (실반납 {formatDateTime(r.actual_end_at)})</>}
                </div>
                {r.purpose && <div className="text-slate-400">목적: {r.purpose}</div>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
