import { FormEvent, useEffect, useState } from "react";
import { ApiError, bookFlight, getBookingWithFlight, searchFlights } from "../api/client";
import { EnrichedBooking, Flight } from "../api/types";
import { BookingDetail } from "../components/BookingDetail";
import { Message } from "../components/Message";
import { useAuth } from "../context/AuthContext";
import { navigate } from "../routing";
import { formatDateTime, toIsoEndOfLocalDay, toIsoStartOfLocalDay } from "../utils/format";
import { addBookingId } from "../utils/storage";

interface SearchStatus {
  type: "success" | "error" | "info";
  message: string;
}

export function SearchPage() {
  const auth = useAuth();
  const [flightNumber, setFlightNumber] = useState("");
  const [airlineName, setAirlineName] = useState("");
  const [departureFrom, setDepartureFrom] = useState("");
  const [departureTo, setDepartureTo] = useState("");
  const [flights, setFlights] = useState<Flight[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [bookingFlightId, setBookingFlightId] = useState<number | null>(null);
  const [status, setStatus] = useState<SearchStatus | null>(null);
  const [bookingDetail, setBookingDetail] = useState<EnrichedBooking | null>(null);

  const runSearch = async () => {
    setStatus(null);
    setIsSearching(true);

    const fromIso = toIsoStartOfLocalDay(departureFrom);
    const toIso = toIsoEndOfLocalDay(departureTo);

    if (fromIso && toIso && new Date(fromIso).getTime() > new Date(toIso).getTime()) {
      setStatus({ type: "error", message: "El inicio del rango debe ser anterior al final." });
      setIsSearching(false);
      return;
    }

    try {
      const response = await searchFlights({
        flightNumber: flightNumber.trim() || undefined,
        airlineName: airlineName.trim() || undefined,
        estDepartureTimeFrom: fromIso,
        estDepartureTimeTo: toIso,
      });
      setFlights(response.items ?? []);
      setHasSearched(true);
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof ApiError ? err.message : "No se pudo buscar vuelos.",
      });
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    void runSearch();
    // Initial load intentionally runs with empty filters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runSearch();
  };

  const reserveFlight = async (flight: Flight) => {
    if (!auth.token) {
      navigate("/login");
      return;
    }

    setStatus(null);
    setBookingFlightId(flight.id);

    try {
      const { id } = await bookFlight(flight.id);
      addBookingId(id, auth.user?.id);
      const detail = await getBookingWithFlight(id);
      setBookingDetail(detail);
      setStatus({ type: "success", message: `Reserva creada con ID ${id}.` });
      setFlights((current) =>
        current.map((item) =>
          item.id === flight.id
            ? { ...item, availableSeats: Math.max(0, item.availableSeats - 1) }
            : item,
        ),
      );
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof ApiError ? err.message : "No se pudo crear la reserva.",
      });
    } finally {
      setBookingFlightId(null);
    }
  };

  return (
    <div className="content-grid">
      <section className="panel search-panel" aria-labelledby="search-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Vuelos</p>
            <h1 id="search-title">Busqueda</h1>
          </div>
          {auth.token ? <span className="status-chip">Reservas activas</span> : null}
        </div>

        <form className="search-form" onSubmit={submitSearch}>
          <label>
            Numero de vuelo
            <input
              value={flightNumber}
              onChange={(event) => setFlightNumber(event.target.value)}
              placeholder="LA101"
            />
          </label>

          <label>
            Aerolinea
            <input
              value={airlineName}
              onChange={(event) => setAirlineName(event.target.value)}
              placeholder="LATAM"
            />
          </label>

          <label>
            Salida desde
            <input
              type="date"
              value={departureFrom}
              onChange={(event) => setDepartureFrom(event.target.value)}
            />
          </label>

          <label>
            Salida hasta
            <input
              type="date"
              value={departureTo}
              onChange={(event) => setDepartureTo(event.target.value)}
            />
          </label>

          <button className="button button-primary" type="submit" disabled={isSearching}>
            {isSearching ? "Buscando..." : "Buscar"}
          </button>
        </form>

        {status ? <Message type={status.type}>{status.message}</Message> : null}

        <div className="table-wrap">
          <table>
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
                  <td className="strong">{flight.flightNumber}</td>
                  <td>{flight.airlineName}</td>
                  <td>{formatDateTime(flight.estDepartureTime)}</td>
                  <td>{formatDateTime(flight.estArrivalTime)}</td>
                  <td>{flight.availableSeats}</td>
                  <td>
                    {auth.token ? (
                      <button
                        className="button button-small"
                        type="button"
                        disabled={bookingFlightId === flight.id || flight.availableSeats <= 0}
                        onClick={() => void reserveFlight(flight)}
                      >
                        {bookingFlightId === flight.id ? "Reservando..." : "Reservar"}
                      </button>
                    ) : (
                      <button className="text-button" type="button" onClick={() => navigate("/login")}>
                        Login
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {!isSearching && hasSearched && flights.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    No encontramos vuelos con esos filtros.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <aside className="side-column">
        {bookingDetail ? (
          <BookingDetail booking={bookingDetail} />
        ) : (
          <section className="panel compact-panel">
            <p className="eyebrow">Estado</p>
            <h2>{auth.token ? "Sin reserva seleccionada" : "Autenticacion pendiente"}</h2>
            <p className="muted">Vuelos encontrados: {flights.length}</p>
          </section>
        )}
      </aside>
    </div>
  );
}
