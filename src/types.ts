export type CurrentUser = {
  id: number
  username: string
  email?: string
  firstName?: string
  lastName?: string
  role: string
}

export type Flight = {
  id: number
  airlineName: string
  flightNumber: string
  estDepartureTime: string
  estArrivalTime: string
  availableSeats: number
}

export type FlightSearchResponse = {
  items: Flight[]
}

export type BookingDetail = {
  id: number
  bookingDate: string
  flightId: number
  flightNumber: string
  estDepartureTime: string
  estArrivalTime: string
  customerId: number
  customerFirstName: string
  customerLastName: string
}

export type BookingWithFlight = BookingDetail & {
  airlineName?: string
}
