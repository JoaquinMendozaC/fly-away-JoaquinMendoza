export interface NewIdDTO {
  id: number;
}

export interface AuthTokenDTO {
  token: string;
}

export interface UserRegisterDTO {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

export interface AuthLoginDTO {
  email: string;
  password: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface Flight {
  id: number;
  airlineName: string;
  flightNumber: string;
  estDepartureTime: string;
  estArrivalTime: string;
  availableSeats: number;
}

export interface FlightSearchParams {
  flightNumber?: string;
  airlineName?: string;
  estDepartureTimeFrom?: string;
  estDepartureTimeTo?: string;
}

export interface FlightSearchResponse {
  items: Flight[];
}

export interface Booking {
  id: number;
  bookingDate: string;
  flightId: number;
  flightNumber: string;
  estDepartureTime: string;
  estArrivalTime: string;
  customerId: number;
  customerFirstName: string;
  customerLastName: string;
}

export interface EnrichedBooking extends Booking {
  airlineName?: string;
  availableSeats?: number;
}
