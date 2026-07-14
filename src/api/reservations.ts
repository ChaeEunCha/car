import { supabase } from '../lib/supabaseClient'

export interface CreateReservationInput {
  vehicle_id: string
  reserver_name: string
  department: string
  purpose: string
  start_at: string
  planned_end_at: string
}

export interface ActionResult {
  ok: boolean
  message?: string
}

export async function createReservation(input: CreateReservationInput): Promise<ActionResult> {
  const { error } = await supabase.from('reservations').insert({
    vehicle_id: input.vehicle_id,
    reserver_name: input.reserver_name,
    department: input.department || null,
    purpose: input.purpose || null,
    start_at: input.start_at,
    planned_end_at: input.planned_end_at,
    status: '예약됨',
  })

  if (error) {
    if (error.code === '23P01') {
      return { ok: false, message: '해당 차량은 그 시간대에 이미 예약이 있습니다.' }
    }
    return { ok: false, message: error.message }
  }
  return { ok: true }
}

export async function startRental(reservationId: string): Promise<ActionResult> {
  const { error } = await supabase
    .from('reservations')
    .update({ status: '대여중' })
    .eq('id', reservationId)
    .eq('status', '예약됨')

  return error ? { ok: false, message: error.message } : { ok: true }
}

export async function returnVehicle(reservationId: string): Promise<ActionResult> {
  const { error } = await supabase
    .from('reservations')
    .update({ status: '반납완료', actual_end_at: new Date().toISOString() })
    .eq('id', reservationId)
    .eq('status', '대여중')

  return error ? { ok: false, message: error.message } : { ok: true }
}

export async function cancelReservation(reservationId: string): Promise<ActionResult> {
  const { error } = await supabase
    .from('reservations')
    .update({ status: '취소' })
    .eq('id', reservationId)
    .eq('status', '예약됨')

  return error ? { ok: false, message: error.message } : { ok: true }
}
