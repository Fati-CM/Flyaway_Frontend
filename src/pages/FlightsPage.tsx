import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, getApiErrorMessage } from '../api'
import { Message } from '../components/Message'
import { useAuth } from '../context/useAuth'
import type { Flight, FlightSearchResponse } from '../types'
import { formatDateTime, toIsoFromDateTimeLocal } from '../utils/date'
import {
  addStoredBookedFlightId,
  addStoredBookingId,
  getStoredBookedFlightIds,
} from '../utils/storage'

type SearchForm = {
  flightNumber: string
  airlineName: string
  departureFrom: string
  departureTo: string
}

function getSearchFromParams(params: URLSearchParams): SearchForm {
  return {
    flightNumber: params.get('flightNumber') ?? '',
    airlineName: params.get('airlineName') ?? '',
    departureFrom: params.get('departureFrom') ?? '',
    departureTo: params.get('departureTo') ?? '',
  }
}

function getParamsFromSearch(search: SearchForm): URLSearchParams {
  const params = new URLSearchParams()
  const entries: Array<[keyof SearchForm, string]> = [
    ['flightNumber', search.flightNumber],
    ['airlineName', search.airlineName],
    ['departureFrom', search.departureFrom],
    ['departureTo', search.departureTo],
  ]

  for (const [key, value] of entries) {
    const trimmedValue = value.trim()
    if (trimmedValue) params.set(key, trimmedValue)
  }

  return params
}

export function FlightsPage() {
  const { isAuthenticated, user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState<SearchForm>(() => getSearchFromParams(searchParams))
  const [flights, setFlights] = useState<Flight[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [bookingFlightId, setBookingFlightId] = useState<number | null>(null)
  const [bookedFlightIds, setBookedFlightIds] = useState<number[]>(() =>
    getStoredBookedFlightIds(user),
  )

  function updateField(field: keyof SearchForm, value: string) {
    setSearch((currentSearch) => ({ ...currentSearch, [field]: value }))
  }

  async function loadFlights(currentSearch = search) {
    setIsLoading(true)
    setError('')

    try {
      const flightNumber = currentSearch.flightNumber.trim()
      const airlineName = currentSearch.airlineName.trim()
      const params = {
        flightNumber: flightNumber || undefined,
        airlineName: airlineName || undefined,
        estDepartureTimeFrom: toIsoFromDateTimeLocal(currentSearch.departureFrom),
        estDepartureTimeTo: toIsoFromDateTimeLocal(currentSearch.departureTo),
      }
      const response = await api.get<FlightSearchResponse>('/flights/search', { params })
      setFlights(response.data.items)
    } catch (apiError) {
      setError(getApiErrorMessage(apiError))
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSuccess('')
    setSearchParams(getParamsFromSearch(search))
  }

  async function handleBook(flightId: number) {
    setError('')
    setSuccess('')

    if (!isAuthenticated) {
      setError('Debes iniciar sesion para reservar un vuelo.')
      return
    }

    if (bookedFlightIds.includes(flightId)) {
      setError('Ya tienes una reserva guardada para este vuelo.')
      return
    }

    setBookingFlightId(flightId)

    try {
      const response = await api.post<{ id: number }>('/flights/book', { flightId })
      addStoredBookingId(response.data.id, user)
      addStoredBookedFlightId(flightId, user)
      setBookedFlightIds((currentIds) => Array.from(new Set([...currentIds, flightId])))
      setSuccess(`Reserva creada con ID ${response.data.id}.`)
      await loadFlights(search)
    } catch (apiError) {
      setError(getApiErrorMessage(apiError))
    } finally {
      setBookingFlightId(null)
    }
  }

  useEffect(() => {
    const urlSearch = getSearchFromParams(searchParams)
    setSearch(urlSearch)
    void loadFlights(urlSearch)
  }, [searchParams])

  useEffect(() => {
    setBookedFlightIds(getStoredBookedFlightIds(user))
  }, [user])

  return (
    <section className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Fly Away Travel</p>
          <h1>Busqueda de vuelos</h1>
        </div>
        <p>
          Filtra por numero de vuelo, aerolinea o rango de salida. Los resultados
          se pueden reservar desde la misma tabla.
        </p>
      </div>

      <form className="card panel search-panel bg-base-100" onSubmit={handleSearch}>
        <label>
          Numero de vuelo
          <input
            className="input input-bordered"
            value={search.flightNumber}
            onChange={(event) => updateField('flightNumber', event.target.value)}
            placeholder="LA101"
          />
        </label>

        <label>
          Aerolinea
          <input
            className="input input-bordered"
            value={search.airlineName}
            onChange={(event) => updateField('airlineName', event.target.value)}
            placeholder="LATAM"
          />
        </label>

        <label>
          Salida desde
          <input
            className="input input-bordered"
            type="datetime-local"
            value={search.departureFrom}
            onChange={(event) => updateField('departureFrom', event.target.value)}
          />
        </label>

        <label>
          Salida hasta
          <input
            className="input input-bordered"
            type="datetime-local"
            value={search.departureTo}
            onChange={(event) => updateField('departureTo', event.target.value)}
          />
        </label>

        <button type="submit" className="btn btn-primary primary-button" disabled={isLoading}>
          {isLoading ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      {error && <Message type="error">{error}</Message>}
      {success && <Message type="success">{success}</Message>}

      <section className="card panel results-panel bg-base-100">
        <div className="section-title">
          <h2>Resultados</h2>
          <span className="badge badge-primary badge-outline">{flights.length} vuelo(s)</span>
        </div>

        {flights.length === 0 && !isLoading ? (
          <p className="empty-state">No encontramos vuelos con esos filtros.</p>
        ) : (
          <div className="table-wrap">
            <table className="table table-zebra">
              <thead>
                <tr>
                  <th>Numero</th>
                  <th>Aerolinea</th>
                  <th>Salida</th>
                  <th>Llegada</th>
                  <th>Asientos</th>
                  <th>Reserva</th>
                </tr>
              </thead>
              <tbody>
                {flights.map((flight) => (
                  <tr key={flight.id}>
                    <td>{flight.flightNumber}</td>
                    <td>{flight.airlineName}</td>
                    <td>{formatDateTime(flight.estDepartureTime)}</td>
                    <td>{formatDateTime(flight.estArrivalTime)}</td>
                    <td>{flight.availableSeats}</td>
                    <td>
                      {isAuthenticated ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary table-button"
                          disabled={
                            bookingFlightId === flight.id || bookedFlightIds.includes(flight.id)
                          }
                          onClick={() => void handleBook(flight.id)}
                        >
                          {bookedFlightIds.includes(flight.id)
                            ? 'Ya reservado'
                            : bookingFlightId === flight.id
                              ? 'Reservando...'
                              : 'Reservar'}
                        </button>
                      ) : (
                        <Link className="btn btn-sm btn-outline table-link" to="/login">
                          Login
                        </Link>
                      )}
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
