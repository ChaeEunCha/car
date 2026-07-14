import { useMemo, useState } from 'react'
import type { Reservation, ReservationStatus, Vehicle } from '../types'
import { formatDateTime, reservationStatusStyle } from '../utils/format'
import { cancelReservation, returnVehicle, startRental } from '../api/reservations'

interface Props {
  reservations: Reservation[]
  vehicles: Vehicle[]
  searchTerm: string
}

const STATUS_OPTIONS: (ReservationStatus | '전체')[] = ['전체', '예약됨', '대여중', '반납완료', '취소']

export function ReservationTable({ reservations, vehicles, searchTerm }: Props) {
  const [departmentFilter, setDepartmentFilter] = useState('전체')
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | '전체'>('전체')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const plateByVehicleId = useMemo(() => {
    const map = new Map<string, string>()
    vehicles.forEach((v) => map.set(v.id, v.plate_number))
    return map
  }, [vehicles])

  const departments = useMemo(() => {
    const set = new Set(reservations.map((r) => r.department).filter(Boolean) as string[])
    return ['전체', ...Array.from(set)]
  }, [reservations])

  const filtered = reservations.filter((r) => {
    if (departmentFilter !== '전체' && r.department !== departmentFilter) return false
    if (statusFilter !== '전체' && r.status !== statusFilter) return false
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      const plate = plateByVehicleId.get(r.vehicle_id)?.toLowerCase() ?? ''
      const name = r.reserver_name.toLowerCase()
      if (!plate.includes(term) && !name.includes(term)) return false
    }
    return true
  })

  async function handleAction(kind: 'start' | 'return' | 'cancel', id: string) {
    setBusyId(id)
    setActionError(null)
    const result =
      kind === 'start' ? await startRental(id) : kind === 'return' ? await returnVehicle(id) : await cancelReservation(id)
    setBusyId(null)
    if (!result.ok) setActionError(result.message ?? '처리 중 오류가 발생했습니다.')
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
        >
          {departments.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ReservationStatus | '전체')}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {actionError && <span className="self-center text-sm text-red-600">{actionError}</span>}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[760px] divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="whitespace-nowrap px-3 py-2 text-left font-medium">예약번호</th>
              <th className="whitespace-nowrap px-3 py-2 text-left font-medium">차량번호</th>
              <th className="whitespace-nowrap px-3 py-2 text-left font-medium">예약자</th>
              <th className="whitespace-nowrap px-3 py-2 text-left font-medium">부서</th>
              <th className="whitespace-nowrap px-3 py-2 text-left font-medium">목적</th>
              <th className="whitespace-nowrap px-3 py-2 text-left font-medium">출발일시</th>
              <th className="whitespace-nowrap px-3 py-2 text-left font-medium">반납예정</th>
              <th className="whitespace-nowrap px-3 py-2 text-left font-medium">실제반납</th>
              <th className="whitespace-nowrap px-3 py-2 text-left font-medium">상태</th>
              <th className="whitespace-nowrap px-3 py-2 text-left font-medium">액션</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((r) => (
              <tr key={r.id} className="text-slate-700">
                <td className="px-3 py-2 whitespace-nowrap text-slate-400">{r.reservation_no}</td>
                <td className="px-3 py-2 whitespace-nowrap font-medium">{plateByVehicleId.get(r.vehicle_id) ?? '-'}</td>
                <td className="px-3 py-2 whitespace-nowrap">{r.reserver_name}</td>
                <td className="px-3 py-2 whitespace-nowrap">{r.department ?? '-'}</td>
                <td className="px-3 py-2 whitespace-nowrap">{r.purpose ?? '-'}</td>
                <td className="px-3 py-2 whitespace-nowrap">{formatDateTime(r.start_at)}</td>
                <td className="px-3 py-2 whitespace-nowrap">{formatDateTime(r.planned_end_at)}</td>
                <td className="px-3 py-2 whitespace-nowrap">{formatDateTime(r.actual_end_at)}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span className={`rounded-full border px-2 py-0.5 text-xs ${reservationStatusStyle[r.status]}`}>
                    {r.status}
                  </span>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <div className="flex gap-1">
                    {r.status === '예약됨' && (
                      <>
                        <button
                          disabled={busyId === r.id}
                          onClick={() => handleAction('start', r.id)}
                          className="rounded-md bg-orange-500 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
                        >
                          대여 시작
                        </button>
                        <button
                          disabled={busyId === r.id}
                          onClick={() => handleAction('cancel', r.id)}
                          className="rounded-md bg-white border border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 disabled:opacity-50"
                        >
                          취소
                        </button>
                      </>
                    )}
                    {r.status === '대여중' && (
                      <button
                        disabled={busyId === r.id}
                        onClick={() => handleAction('return', r.id)}
                        className="rounded-md bg-emerald-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
                      >
                        반납 완료
                      </button>
                    )}
                    {(r.status === '반납완료' || r.status === '취소') && (
                      <span className="text-xs text-slate-300">-</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={10} className="px-3 py-6 text-center text-slate-400">
                  조건에 맞는 예약이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
