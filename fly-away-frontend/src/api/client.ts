import {
  AuthLoginDTO,
  AuthTokenDTO,
  Booking,
  EnrichedBooking,
  Flight,
  FlightSearchParams,
  FlightSearchResponse,
  NewIdDTO,
  User,
  UserRegisterDTO,
} from "./types";
import { getToken } from "../utils/storage";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function buildUrl(path: string, params?: Record<string, string | undefined>): string {
  const url = new URL(path, API_BASE_URL);

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value);
  });

  return url.toString();
}

async function extractError(response: Response): Promise<string> {
  const fallback = response.status === 401
    ? "Necesitas iniciar sesion para continuar."
    : `La solicitud fallo con estado ${response.status}.`;

  const text = await response.text();
  if (!text) return fallback;

  try {
    const data = JSON.parse(text) as { detail?: string; title?: string; message?: string };
    return data.detail || data.message || data.title || fallback;
  } catch {
    return text;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  params?: Record<string, string | undefined>,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(buildUrl(path, params), {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new ApiError(await extractError(response), response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("Content-Type") ?? "";
  if (contentType.includes("application/json")) {
    return response.json() as Promise<T>;
  }

  return response.text() as Promise<T>;
}

export function registerUser(input: UserRegisterDTO): Promise<NewIdDTO> {
  return request<NewIdDTO>("/users/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function loginUser(input: AuthLoginDTO): Promise<AuthTokenDTO> {
  return request<AuthTokenDTO>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getCurrentUser(): Promise<User> {
  return request<User>("/users/current");
}

export function searchFlights(params: FlightSearchParams): Promise<FlightSearchResponse> {
  return request<FlightSearchResponse>("/flights/search", {}, {
    flightNumber: params.flightNumber,
    airlineName: params.airlineName,
    estDepartureTimeFrom: params.estDepartureTimeFrom,
    estDepartureTimeTo: params.estDepartureTimeTo,
  });
}

export function bookFlight(flightId: number): Promise<NewIdDTO> {
  return request<NewIdDTO>("/flights/book", {
    method: "POST",
    body: JSON.stringify({ flightId }),
  });
}

export function getBooking(id: number): Promise<Booking> {
  return request<Booking>(`/flights/book/${id}`);
}

export function getFlight(id: number): Promise<Flight> {
  return request<Flight>(`/flights/${id}`);
}

export async function getBookingWithFlight(id: number): Promise<EnrichedBooking> {
  const booking = await getBooking(id);

  try {
    const flight = await getFlight(booking.flightId);
    return {
      ...booking,
      airlineName: flight.airlineName,
      availableSeats: flight.availableSeats,
    };
  } catch {
    return booking;
  }
}
