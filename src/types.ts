export type VehicleStatus = '가능' | '대여중' | '예약됨' | '정비중'
export type ReservationStatus = '예약됨' | '대여중' | '반납완료' | '취소'

export interface Vehicle {
  id: string
  plate_number: string
  model: string
  year: number | null
  color: string | null
  capacity: number | null
  fuel_type: string | null
  department: string | null
  status: VehicleStatus
  parking_location: string | null
  note: string | null
  created_at: string
}

export interface Reservation {
  id: string
  reservation_no: string
  vehicle_id: string
  reserver_name: string
  department: string | null
  purpose: string | null
  start_at: string
  planned_end_at: string
  actual_end_at: string | null
  status: ReservationStatus
  created_at: string
  updated_at: string
}
