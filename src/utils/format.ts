import type { ReservationStatus, VehicleStatus } from '../types'

export const vehicleStatusStyle: Record<VehicleStatus, string> = {
  가능: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  대여중: 'bg-orange-100 text-orange-700 border-orange-300',
  예약됨: 'bg-blue-100 text-blue-700 border-blue-300',
  정비중: 'bg-slate-200 text-slate-600 border-slate-300',
}

export const reservationStatusStyle: Record<ReservationStatus, string> = {
  예약됨: 'bg-blue-100 text-blue-700 border-blue-300',
  대여중: 'bg-orange-100 text-orange-700 border-orange-300',
  반납완료: 'bg-slate-100 text-slate-500 border-slate-300',
  취소: 'bg-red-100 text-red-500 border-red-300 line-through',
}

export function formatDateTime(value: string | null): string {
  if (!value) return '-'
  const d = new Date(value)
  return d.toLocaleString('ko-KR', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
