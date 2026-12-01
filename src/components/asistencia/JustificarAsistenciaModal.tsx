import { useState, type FormEvent } from "react";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import { justificarAsistencia } from "../../Services/Asistencia/asistencia";
import type { AsistenciaResponse } from "../../models/asistencia.type";
import { formatHora } from "./formatoAsistencia";

//Mismo límite que valida la API (Asistencia.MaximoCaracteresMotivoJustificacion)
const MAX_MOTIVO = 300;

type JustificarAsistenciaModalProps = {
  asistencia: AsistenciaResponse;
  onClose: () => void;
  onJustificada: (mensaje: string) => void;
};

const JustificarAsistenciaModal = ({ asistencia, onClose, onJustificada }: JustificarAsistenciaModalProps) => {
  const [motivo, setMotivo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detalle =
    asistencia.estado === 3
      ? `Retardo de ${asistencia.minutosRetardo} min (entrada a las ${formatHora(asistencia.horaEntrada)})`
      : "Sin registro de entrada";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      const response = await justificarAsistencia(asistencia.idReserva, { motivoJustificacion: motivo.trim() });
      onJustificada(response.message ?? "Asistencia justificada.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo justificar la asistencia.");
      setGuardando(false);
    }
  };

  return (
    <Modal open title="Justificar asistencia" onClose={onClose}>
      <form className="user-form cancelar-reserva-form" onSubmit={handleSubmit}>
        <p>
          {asistencia.nombreUsuario && `${asistencia.nombreUsuario} · `}
          {asistencia.fechaEvento} · {formatHora(asistencia.horaProgramadaInicio)} –{" "}
          {formatHora(asistencia.horaProgramadaFin)}
          <br />
          {detalle}
        </p>
        <div className="field">
          <label className="field__label" htmlFor="motivoJustificacion">
            Motivo
          </label>
          <textarea
            id="motivoJustificacion"
            className="cancelar-reserva-form__motivo"
            name="motivoJustificacion"
            rows={4}
            required
            maxLength={MAX_MOTIVO}
            value={motivo}
            onChange={(event) => setMotivo(event.currentTarget.value)}
            disabled={guardando}
          />
          <p className="field__hint">{motivo.length}/{MAX_MOTIVO} caracteres</p>
        </div>

        <p className="modal__text">
          La asistencia quedará como "Justificada" y se conservarán la hora de entrada y los minutos de retardo.
        </p>

        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="user-form__actions">
          <Button variant="outline" onClick={onClose} disabled={guardando}>
            Cancelar
          </Button>
          <Button type="submit" disabled={guardando || !motivo.trim()}>
            {guardando ? "Justificando..." : "Justificar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default JustificarAsistenciaModal;
