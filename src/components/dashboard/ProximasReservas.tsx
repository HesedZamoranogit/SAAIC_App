import type { ReservaInstanciaDiaria } from '../../models/reserve.type';
import { formatDiaCorto, formatHora } from '../../utils/fecha';

type ProximasReservasProps = {
  reservas: ReservaInstanciaDiaria[];
  //yyyy-MM-dd, las de hoy dicen "Hoy" en lugar del dia
  fechaHoy: string;
  //false mientras carga o si hubo error: se muestra un guion como en las demas tarjetas
  listo: boolean;
};

//Tercera tarjeta del administrador: lista corta de las siguientes reservas de todos los usuarios
const ProximasReservas = ({ reservas, fechaHoy, listo }: ProximasReservasProps) => {
  const renderContenido = () => {
    if (!listo) return <p className="stat-card__value">—</p>;
    if (reservas.length === 0) return <p className="stat-card__detail">No hay más reservas esta semana.</p>;

    return (
      <ul className="next-list" role="list">
        {reservas.map((reserva) => (
          <li
            key={reserva.id}
            className="next-list__item"
            title={`${reserva.descripcion} · ${reserva.nombreEspacio} · ${reserva.responsableEvento}`}
          >
            <time className="next-list__time" dateTime={`${reserva.fecha}T${reserva.horaInicio}`}>
              {reserva.fecha === fechaHoy ? 'Hoy' : formatDiaCorto(reserva.fecha)} {formatHora(reserva.horaInicio)}
            </time>
            <span className="next-list__title">
              {reserva.descripcion} · {reserva.nombreEspacio}
            </span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <article className="stat-card">
      <h2 className="stat-card__label">Próximas reservas</h2>
      {renderContenido()}
    </article>
  );
};

export default ProximasReservas;
