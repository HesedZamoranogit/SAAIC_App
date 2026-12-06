import Button from "../ui/Button";
import SuccessNotice from "../ui/SuccessNotice";
import { useAsistenciasHoy } from "../../hooks/useAsistenciasHoy";
import type { AsistenciaHoyResponse } from "../../models/asistencia.type";
import { formatHora, tonoEstadoAsistencia } from "./formatoAsistencia";

//Texto bajo el evento cuando no hay botón disponible: la API ya manda el motivo de cada caso
const motivoSinAccion = (evento: AsistenciaHoyResponse) => {
  if (!evento.horaEntrada) return evento.motivoEntradaNoDisponible;
  if (!evento.horaSalida) return evento.motivoSalidaNoDisponible;
  return "Entrada y salida registradas.";
};

type EventoHoyProps = {
  evento: AsistenciaHoyResponse;
  marcando: boolean;
  deshabilitado: boolean;
  onEntrada: () => void;
  onSalida: () => void;
};

const EventoHoy = ({ evento, marcando, deshabilitado, onEntrada, onSalida }: EventoHoyProps) => (
  <li className="asistencia-hoy__item">
    <div className="asistencia-hoy__horario">
      <strong>{formatHora(evento.horaProgramadaInicio)}</strong>
      <span>{formatHora(evento.horaProgramadaFin)}</span>
    </div>

    <div className="asistencia-hoy__detalle">
      <p className="asistencia-hoy__titulo">{evento.descripcion}</p>
      <p className="asistencia-hoy__lugar">
        {evento.nombreEspacio} · {evento.nombreCampus} · {evento.tipoReservaDescripcion}
      </p>
      <p className="asistencia-hoy__marcas">
        Entrada: {formatHora(evento.horaEntrada)} · Salida: {formatHora(evento.horaSalida)}
        {evento.minutosRetardo > 0 && ` · Retardo: ${evento.minutosRetardo} min`}
      </p>
    </div>

    <div className="asistencia-hoy__accion">
      <span className={`chip chip--${tonoEstadoAsistencia(evento.estado)}`}>{evento.estadoDescripcion}</span>
      {evento.puedeMarcarEntrada ? (
        <Button onClick={onEntrada} disabled={deshabilitado}>
          {marcando ? "Registrando..." : "Marcar entrada"}
        </Button>
      ) : evento.puedeMarcarSalida ? (
        <Button variant="secondary" onClick={onSalida} disabled={deshabilitado}>
          {marcando ? "Registrando..." : "Marcar salida"}
        </Button>
      ) : (
        <p className="asistencia-hoy__motivo">{motivoSinAccion(evento)}</p>
      )}
    </div>
  </li>
);

const AsistenciaHoy = () => {
  //La lista se refresca sola cada minuto (ver useAsistenciasHoy), por eso no hay botón "Actualizar"
  const { eventos, loading, error, marcarEntrada, marcarSalida, marcando, mensaje, limpiarMensaje, errorMarcado } =
    useAsistenciasHoy();

  return (
    <>
      {mensaje && <SuccessNotice message={mensaje} onDismiss={limpiarMensaje} />}
      {errorMarcado && <p className="form-error" role="alert">{errorMarcado}</p>}

      {loading && eventos.length === 0 ? (
        <p role="status">Cargando eventos de hoy...</p>
      ) : error ? (
        <p className="form-error" role="alert">{error}</p>
      ) : eventos.length === 0 ? (
        <p>No tienes eventos programados para hoy.</p>
      ) : (
        <ul className="asistencia-hoy" role="list">
          {eventos.map((evento) => (
            <EventoHoy
              key={evento.idReserva}
              evento={evento}
              marcando={marcando === evento.idReserva}
              deshabilitado={marcando !== null}
              onEntrada={() => marcarEntrada(evento.idReserva)}
              onSalida={() => marcarSalida(evento.idReserva)}
            />
          ))}
        </ul>
      )}
    </>
  );
};

export default AsistenciaHoy;
