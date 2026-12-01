import { useEffect, useState, type FormEvent } from "react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import {
  actualizarConfiguracionAsistencia,
  getConfiguracionSistema,
} from "../../Services/Asistencia/asistencia";

//Mismos límites que valida la API (ConfiguracionSistema.ActualizarConfiguracionAsistencia)
const MAX_TOLERANCIA = 120;
const MAX_ANTICIPACION = 180;
//Fijo en la API (Asistencia.MinutosGraciaCheckOut); se muestra solo como referencia
const MINUTOS_GRACIA_SALIDA = 60;

type ConfiguracionAsistenciaModalProps = {
  onClose: () => void;
  onSaved: (mensaje: string) => void;
};

const ConfiguracionAsistenciaModal = ({ onClose, onSaved }: ConfiguracionAsistenciaModalProps) => {
  const [tolerancia, setTolerancia] = useState("");
  const [anticipacion, setAnticipacion] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getConfiguracionSistema()
      .then((response) => {
        if (!active || !response.data) return;
        setTolerancia(String(response.data.minutosToleranciaRetardo));
        setAnticipacion(String(response.data.minutosAnticipacionCheckIn));
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "No se pudo obtener la configuración.");
      })
      .finally(() => {
        if (active) setCargando(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      const response = await actualizarConfiguracionAsistencia({
        minutosToleranciaRetardo: Number(tolerancia),
        minutosAnticipacionCheckIn: Number(anticipacion),
      });
      onSaved(response.message ?? "Configuración guardada.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo guardar la configuración.");
      setGuardando(false);
    }
  };

  const deshabilitado = cargando || guardando;

  return (
    <Modal open title="Configuración de asistencia" onClose={onClose}>
      <form className="user-form" onSubmit={handleSubmit}>
        <Input
          label="Tolerancia para retardo (minutos)"
          name="minutosToleranciaRetardo"
          type="number"
          inputMode="numeric"
          min={0}
          max={MAX_TOLERANCIA}
          step={1}
          required
          disabled={deshabilitado}
          value={tolerancia}
          onChange={(event) => setTolerancia(event.currentTarget.value)}
          hint={`Minutos después del inicio en que la entrada todavía cuenta como "Presente"; después es "Retardo". De 0 a ${MAX_TOLERANCIA}.`}
        />
        <Input
          label="Anticipación para marcar entrada (minutos)"
          name="minutosAnticipacionCheckIn"
          type="number"
          inputMode="numeric"
          min={0}
          max={MAX_ANTICIPACION}
          step={1}
          required
          disabled={deshabilitado}
          value={anticipacion}
          onChange={(event) => setAnticipacion(event.currentTarget.value)}
          hint={`Cuántos minutos antes del inicio se habilita el botón "Marcar entrada". De 0 a ${MAX_ANTICIPACION}.`}
        />

        <p className="modal__text">
          La salida se puede marcar hasta {MINUTOS_GRACIA_SALIDA} minutos después del fin del evento (valor fijo).
          Los cambios aplican a las entradas que se marquen a partir de ahora.
        </p>

        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="user-form__actions">
          <Button variant="outline" onClick={onClose} disabled={guardando}>
            Cancelar
          </Button>
          <Button type="submit" disabled={deshabilitado}>
            {guardando ? "Guardando..." : "Guardar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ConfiguracionAsistenciaModal;
