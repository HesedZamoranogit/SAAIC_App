import type { DiaCalendario } from '../../utils/dashboard';
import { formatDiaCorto, formatHora } from '../../utils/fecha';

type CalendarioSemanalProps = {
  dias: DiaCalendario[];
  //yyyy-MM-dd, para resaltar la columna de hoy
  fechaHoy: string;
};

const CalendarioSemanal = ({ dias, fechaHoy }: CalendarioSemanalProps) => {
  const sinReservas = dias.every((dia) => dia.reservas.length === 0);

  return (
    <>
      <ol className="week-calendar" role="list">
        {dias.map(({ fecha, reservas }) => (
          //aria-current="date" le indica a los lectores de pantalla cual es el dia de hoy (y el CSS lo resalta)
          <li key={fecha} className="week-calendar__day" aria-current={fecha === fechaHoy ? 'date' : undefined}>
            <h3 className="week-calendar__header">
              <time dateTime={fecha}>{formatDiaCorto(fecha)}</time>
            </h3>
            <ul className="week-calendar__events" role="list">
              {reservas.map((reserva) => (
                <li
                  key={reserva.id}
                  className="calendar-event"
                  title={`${reserva.descripcion} · ${reserva.nombreEspacio} · ${reserva.responsableEvento}`}
                >
                  <time className="calendar-event__time" dateTime={reserva.horaInicio}>
                    {formatHora(reserva.horaInicio)}
                  </time>
                  <span className="calendar-event__title">{reserva.descripcion}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {sinReservas && <p className="slot-message">No hay reservas esta semana.</p>}
    </>
  );
};

export default CalendarioSemanal;
