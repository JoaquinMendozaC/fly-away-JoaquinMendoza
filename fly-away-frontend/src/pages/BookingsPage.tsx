import { FormEvent, useCallback, useEffect, useState } from "react";
import { ApiError, getBookingWithFlight } from "../api/client";
import { EnrichedBooking } from "../api/types";
import { BookingDetail } from "../components/BookingDetail";
import { Message } from "../components/Message";
import { useAuth } from "../context/AuthContext";
import { formatDateTime } from "../utils/format";
import { addBookingId, getBookingIds } from "../utils/storage";

export function BookingsPage() {
  const auth = useAuth();
  const [bookings, setBookings] = useState<EnrichedBooking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<EnrichedBooking | null>(null);
  const [manualId, setManualId] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const loadBookings = useCallback(async () => {
    setError("");
    setIsLoading(true);

    const ids = getBookingIds(auth.user?.id);
    if (ids.length === 0) {
      setBookings([]);
      setSelectedBooking(null);
      setIsLoading(false);
      return;
    }

    const settled = await Promise.allSettled(ids.map((id) => getBookingWithFlight(id)));
    const loaded = settled
      .filter((result): result is PromiseFulfilledResult<EnrichedBooking> => result.status === "fulfilled")
      .map((result) => result.value)
      .sort((left, right) => right.id - left.id);

    setBookings(loaded);
    setSelectedBooking((current) => current ?? loaded[0] ?? null);

    if (loaded.length !== ids.length) {
      setError("Algunas reservas guardadas no pudieron cargarse.");
    }

    setIsLoading(false);
  }, [auth.user?.id]);

  useEffect(() => {
    if (!auth.isLoadingUser) {
      void loadBookings();
    }
  }, [auth.isLoadingUser, loadBookings]);

  const submitManualLookup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const id = Number(manualId);
    if (!Number.isInteger(id) || id <= 0) {
      setError("Ingresa un ID de reserva valido.");
      return;
    }

    setIsLoading(true);
    try {
      const booking = await getBookingWithFlight(id);
      addBookingId(id, auth.user?.id);
      setBookings((current) => {
        const withoutDuplicate = current.filter((item) => item.id !== id);
        return [booking, ...withoutDuplicate].sort((left, right) => right.id - left.id);
      });
      setSelectedBooking(booking);
      setManualId("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo cargar esa reserva.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="content-grid">
      <section className="panel" aria-labelledby="bookings-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Cuenta</p>
            <h1 id="bookings-title">Mis reservas</h1>
          </div>
          <button className="button button-secondary" type="button" onClick={() => void loadBookings()}>
            Actualizar
          </button>
        </div>

        <form className="lookup-form" onSubmit={submitManualLookup}>
          <label>
            ID de reserva
            <input
              inputMode="numeric"
              value={manualId}
              onChange={(event) => setManualId(event.target.value)}
              placeholder="1"
            />
          </label>
          <button className="button button-primary" type="submit" disabled={isLoading}>
            Ver detalle
          </button>
        </form>

        {error ? <Message type="error">{error}</Message> : null}

        <div className="table-wrap">
          <table>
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
                  <td className="strong">#{booking.id}</td>
                  <td>{booking.flightNumber}</td>
                  <td>{booking.airlineName ?? "-"}</td>
                  <td>{formatDateTime(booking.estDepartureTime)}</td>
                  <td>
                    <button
                      className="button button-small"
                      type="button"
                      onClick={() => setSelectedBooking(booking)}
                    >
                      Ver
                    </button>
                  </td>
                </tr>
              ))}

              {!isLoading && bookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    Aun no tienes reservas guardadas.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <aside className="side-column">
        {selectedBooking ? (
          <BookingDetail booking={selectedBooking} />
        ) : (
          <section className="panel compact-panel">
            <p className="eyebrow">Detalle</p>
            <h2>{isLoading ? "Cargando..." : "Sin seleccion"}</h2>
            <p className="muted">Reservas guardadas: {bookings.length}</p>
          </section>
        )}
      </aside>
    </div>
  );
}
