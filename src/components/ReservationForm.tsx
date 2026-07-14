import { useEffect, useState } from 'react'
import type { Vehicle } from '../types'
import { createReservation } from '../api/reservations'
import { toLocalInputValue } from '../utils/format'

interface Props {
  vehicles: Vehicle[]
  presetVehicleId: string | null
  onDone: () => void
}

export function ReservationForm({ vehicles, presetVehicleId, onDone }: Props) {
  const [vehicleId, setVehicleId] = useState('')
  const [reserverName, setReserverName] = useState('')
  const [department, setDepartment] = useState('')
  const [purpose, setPurpose] = useState('')
  const [startAt, setStartAt] = useState('')
  const [endAt, setEndAt] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    if (presetVehicleId) setVehicleId(presetVehicleId)
  }, [presetVehicleId])

  const availableVehicles = vehicles.filter((v) => v.status !== '정비중')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!vehicleId) return setError('차량을 선택해주세요.')
    if (!reserverName.trim()) return setError('예약자명을 입력해주세요.')
    if (!startAt || !endAt) return setError('출발/반납 예정 일시를 입력해주세요.')

    const start = new Date(startAt)
    const end = new Date(endAt)
    if (end <= start) return setError('반납예정일시는 출발일시보다 이후여야 합니다.')
    if (start.getTime() < Date.now() - 60_000) return setError('과거 시각으로는 예약할 수 없습니다.')

    setSubmitting(true)
    const result = await createReservation({
      vehicle_id: vehicleId,
      reserver_name: reserverName.trim(),
      department: department.trim(),
      purpose: purpose.trim(),
      start_at: start.toISOString(),
      planned_end_at: end.toISOString(),
    })
    setSubmitting(false)

    if (!result.ok) {
      setError(result.message ?? '예약 등록에 실패했습니다.')
      return
    }

    setSuccess('예약이 등록되었습니다.')
    setReserverName('')
    setDepartment('')
    setPurpose('')
    setStartAt('')
    setEndAt('')
    onDone()
  }

  const nowLocal = toLocalInputValue(new Date())

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-slate-600">차량 선택</span>
        <select
          value={vehicleId}
          onChange={(e) => setVehicleId(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          <option value="">선택하세요</option>
          {availableVehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.plate_number} ({v.model}) - {v.status}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="text-slate-600">예약자명</span>
        <input
          value={reserverName}
          onChange={(e) => setReserverName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2"
          placeholder="홍길동"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="text-slate-600">부서</span>
        <input
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2"
          placeholder="개발팀"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="text-slate-600">대여 목적</span>
        <input
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2"
          placeholder="외부 미팅"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="text-slate-600">출발일시</span>
        <input
          type="datetime-local"
          value={startAt}
          min={nowLocal}
          onChange={(e) => setStartAt(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="text-slate-600">반납예정일시</span>
        <input
          type="datetime-local"
          value={endAt}
          min={startAt || nowLocal}
          onChange={(e) => setEndAt(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>

      <div className="sm:col-span-2 flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:bg-slate-400"
        >
          {submitting ? '등록 중...' : '예약하기'}
        </button>
        {error && <span className="text-sm text-red-600">{error}</span>}
        {success && <span className="text-sm text-emerald-600">{success}</span>}
      </div>
    </form>
  )
}
