import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, getApiErrorMessage } from '../api'
import { Message } from '../components/Message'
import { useAuth } from '../context/useAuth'
import type { BookingDetail, BookingWithFlight, Flight } from '../types'
import { formatDateTime } from '../utils/date'
import { getStoredBookingIds } from '../utils/storage'

export function MyBookingsPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<BookingWithFlight[]>([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadBookings() {
      setIsLoading(true)
      setError('')

      const ids = getStoredBookingIds(user)

      if (ids.length === 0) {
        setBookings([])
        setIsLoading(false)
        return
      }

      try {
        const bookingResponses = await Promise.all(
          ids.map((bookingId) => api.get<BookingDetail>(`/flights/book/${bookingId}`)),
        )
        const bookingDetails = bookingResponses.map((response) => response.data)
        const flightResponses = await Promise.all(
          bookingDetails.map((booking) => api.get<Flight>(`/flights/${booking.flightId}`)),
        )
        const flightsById = new Map(
          flightResponses.map((response) => [response.data.id, response.data.airlineName]),
        )

        setBookings(
          bookingDetails.map((booking) => ({
            ...booking,
            airlineName: flightsById.get(booking.flightId),
          })),
        )
      } catch (apiError) {
        setError(getApiErrorMessage(apiError))
      } finally {
        setIsLoading(false)
      }
    }

    void loadBookings()
  }, [user])

  return (
    <section className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Historial local</p>
          <h1>Mis reservas</h1>
        </div>
        <p>
          Esta vista usa los IDs guardados en localStorage y consulta el detalle
          protegido de cada reserva.
        </p>
      </div>

      {error && <Message type="error">{error}</Message>}

      <section className="card panel results-panel bg-base-100">
        <div className="section-title">
          <h2>Reservas guardadas</h2>
          <span className="badge badge-primary badge-outline">{bookings.length} reserva(s)</span>
        </div>

        {isLoading ? (
          <p className="empty-state">Cargando reservas...</p>
        ) : bookings.length === 0 ? (
          <p className="empty-state">Aun no tienes reservas guardadas en este navegador.</p>
        ) : (
          <div className="table-wrap">
            <table className="table table-zebra">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Numero</th>
                  <th>Aerolinea</th>
                  <th>Salida</th>
                  <th>Detalle</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.id}</td>
                    <td>{booking.flightNumber}</td>
                    <td>{booking.airlineName ?? 'No disponible'}</td>
                    <td>{formatDateTime(booking.estDepartureTime)}</td>
                    <td>
                      <Link className="btn btn-sm btn-outline table-link" to={`/bookings/${booking.id}`}>
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  )
}
