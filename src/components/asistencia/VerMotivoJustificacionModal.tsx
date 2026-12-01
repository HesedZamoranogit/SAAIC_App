import Button from "../ui/Button";
import Modal from "../ui/Modal";
import type { AsistenciaResponse } from "../../models/asistencia.type";
import { formatHora, motivoJustificacion } from "./formatoAsistencia";

type VerMotivoJustificacionModalProps = {
  asistencia: AsistenciaResponse;
  onClose: () => void;
};

const VerMotivoJustificacionModal = ({ asistencia, onClose }: VerMotivoJustificacionModalProps) => {
  const justificacion = motivoJustificacion(asistencia.observaciones);
  //Si tiene hora de entrada fue un retardo; si no, una falta
  const detalle = asistencia.horaEntrada
    ? `Retardo de ${asistencia.minutosRetardo} min (entrada a las ${formatHora(asistencia.horaEntrada)})`
    : "Sin registro de entrada";

  return (
    <Modal open title="Motivo de justificación" onClose={onClose}>
      <div className="user-form ver-motivo-cancelacion">
        <p>
          {asistencia.nombreUsuario && `${asistencia.nombreUsuario} · `}
          {asistencia.fechaEvento} · {formatHora(asistencia.horaProgramadaInicio)} –{" "}
          {formatHora(asistencia.horaProgramadaFin)}
          <br />
          {detalle}
        </p>
        <p>{justificacion?.motivo || "No se encontró el motivo de esta justificación."}</p>
        {justificacion?.autor && (
          <p className="modal__text">Justificada por: {justificacion.autor}</p>
        )}
        <div className="user-form__actions">
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default VerMotivoJustificacionModal;
