import type { ReserveResponse } from '../../models/reserve.type';
import { formatFechaCorta, formatHora } from '../../utils/fecha';

type ReservaRegistradaProps = {
  reserva: ReserveResponse;
  //Segundos que tarda en regresar a Consultar Espacios
  segundos: number;
};

//Aviso que aparece dentro del formulario cuando la reserva se registro
const ReservaRegistrada = ({ reserva, segundos }: ReservaRegistradaProps) => {
  const variosDias = reserva.fechaInicio !== reserva.fechaFin;

  return (
    //role="status": el lector de pantalla lo anuncia sin interrumpir lo que este leyendo
    <div className="form-success reserva-registrada" role="status">
      <p className="reserva-registrada__title">¡Reserva registrada!</p>
      <p>
        {reserva.nombreEspacio} · {reserva.nombreCampus} · {formatFechaCorta(reserva.fechaInicio)}
        {variosDias && ` – ${formatFechaCorta(reserva.fechaFin)}`} · {formatHora(reserva.horaInicio)} –{' '}
        {formatHora(reserva.horaFin)}
      </p>
      <p>Te llevaremos a Consultar Espacios en {segundos} segundos...</p>
    </div>
  );
};

export default ReservaRegistrada;
