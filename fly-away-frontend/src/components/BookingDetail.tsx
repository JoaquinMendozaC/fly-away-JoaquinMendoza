import { EnrichedBooking } from "../api/types";
import { formatDateTime } from "../utils/format";

interface BookingDetailProps {
  booking: EnrichedBooking;
}

export function BookingDetail({ booking }: BookingDetailProps) {
  return (
    <section className="panel detail-panel" aria-labelledby={`booking-${booking.id}`}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Reserva</p>
          <h2 id={`booking-${booking.id}`}>#{booking.id}</h2>
        </div>
        <span className="status-chip">Confirmada</span>
      </div>

      <dl className="detail-grid">
        <div>
          <dt>Vuelo</dt>
          <dd>{booking.flightNumber}</dd>
        </div>
        <div>
          <dt>Aerolinea</dt>
          <dd>{booking.airlineName ?? "-"}</dd>
        </div>
        <div>
          <dt>Salida</dt>
          <dd>{formatDateTime(booking.estDepartureTime)}</dd>
        </div>
        <div>
          <dt>Llegada</dt>
          <dd>{formatDateTime(booking.estArrivalTime)}</dd>
        </div>
        <div>
          <dt>Pasajero</dt>
          <dd>
            {booking.customerFirstName} {booking.customerLastName}
          </dd>
        </div>
        <div>
          <dt>Creada</dt>
          <dd>{formatDateTime(booking.bookingDate)}</dd>
        </div>
      </dl>
    </section>
  );
}
