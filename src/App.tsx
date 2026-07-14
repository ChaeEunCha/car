import { useRef, useState } from 'react'
import { useVehicles } from './hooks/useVehicles'
import { useReservations } from './hooks/useReservations'
import { VehicleBoard } from './components/VehicleBoard'
import { VehicleDetailModal } from './components/VehicleDetailModal'
import { ReservationForm } from './components/ReservationForm'
import { ReservationTable } from './components/ReservationTable'
import type { Vehicle } from './types'

function App() {
  const { vehicles, loading: vehiclesLoading, error: vehiclesError } = useVehicles()
  const { reservations, loading: reservationsLoading, error: reservationsError } = useReservations()

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null)
  const [presetVehicleId, setPresetVehicleId] = useState<string | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  const filteredVehicles = vehicles.filter((v) => {
    if (!searchTerm) return true
    const term = searchTerm.toLowerCase()
    return v.plate_number.toLowerCase().includes(term) || v.model.toLowerCase().includes(term)
  })

  function scrollToForm(vehicleId: string) {
    setPresetVehicleId(vehicleId)
    setSelectedVehicle(null)
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-[max(4rem,env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <h1 className="text-base font-bold text-slate-900 sm:text-lg">🚗 사내 공유차량 예약 시스템</h1>
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="차량번호 · 예약자명 검색"
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm sm:ml-auto sm:w-64"
          />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 space-y-10">
        <section>
          <h2 className="mb-3 text-base font-semibold text-slate-800">차량 현황 ({filteredVehicles.length}대)</h2>
          {vehiclesLoading && <p className="text-sm text-slate-400">불러오는 중...</p>}
          {vehiclesError && <p className="text-sm text-red-600">차량 목록을 불러오지 못했습니다: {vehiclesError}</p>}
          {!vehiclesLoading && !vehiclesError && (
            <VehicleBoard
              vehicles={filteredVehicles}
              reservations={reservations}
              onSelectVehicle={setSelectedVehicle}
            />
          )}
        </section>

        <section ref={formRef}>
          <h2 className="mb-3 text-base font-semibold text-slate-800">예약하기</h2>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <ReservationForm
              vehicles={vehicles}
              presetVehicleId={presetVehicleId}
              onDone={() => setPresetVehicleId(null)}
            />
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold text-slate-800">예약 목록 · 대여대장</h2>
          {reservationsLoading && <p className="text-sm text-slate-400">불러오는 중...</p>}
          {reservationsError && (
            <p className="text-sm text-red-600">예약 목록을 불러오지 못했습니다: {reservationsError}</p>
          )}
          {!reservationsLoading && !reservationsError && (
            <ReservationTable reservations={reservations} vehicles={vehicles} searchTerm={searchTerm} />
          )}
        </section>
      </main>

      {selectedVehicle && (
        <VehicleDetailModal
          vehicle={selectedVehicle}
          reservations={reservations}
          onClose={() => setSelectedVehicle(null)}
          onReserve={() => scrollToForm(selectedVehicle.id)}
        />
      )}
    </div>
  )
}

export default App
