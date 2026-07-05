import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, getApiErrorMessage } from '../api'
import { Message } from '../components/Message'
import type { BookingDetail } from '../types'
import { formatDateTime } from '../utils/date'

export function BookingDetailPage() {
  const { id } = useParams()
  const [booking, setBooking] = useState<BookingDetail | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadBooking() {
      if (!id) return

      setIsLoading(true)
      setError('')

      try {
        const response = await api.get<BookingDetail>(`/flights/book/${id}`)
        setBooking(response.data)
      } catch (apiError) {
        setError(getApiErrorMessage(apiError))
      } finally {
        setIsLoading(false)
      }
    }

    void loadBooking()
  }, [id])

  return (
    <section className="page-stack narrow-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Detalle</p>
          <h1>Reserva #{id}</h1>
        </div>
        <Link className="btn btn-outline secondary-link" to="/bookings">
          Volver a mis reservas
        </Link>
      </div>

      {error && <Message type="error">{error}</Message>}

      <section className="card panel detail-panel bg-base-100">
        {isLoading ? (
          <p className="empty-state">Cargando reserva...</p>
        ) : booking ? (
          <dl className="detail-list">
            <div>
              <dt>Numero de vuelo</dt>
              <dd>{booking.flightNumber}</dd>
            </div>
            <div>
              <dt>Pasajero</dt>
              <dd>
                {booking.customerFirstName} {booking.customerLastName}
              </dd>
            </div>
            <div>
              <dt>Fecha de reserva</dt>
              <dd>{formatDateTime(booking.bookingDate)}</dd>
            </div>
            <div>
              <dt>Salida</dt>
              <dd>{formatDateTime(booking.estDepartureTime)}</dd>
            </div>
            <div>
              <dt>Llegada</dt>
              <dd>{formatDateTime(booking.estArrivalTime)}</dd>
            </div>
          </dl>
        ) : (
          <p className="empty-state">No se encontro la reserva.</p>
        )}
      </section>
    </section>
  )
}
