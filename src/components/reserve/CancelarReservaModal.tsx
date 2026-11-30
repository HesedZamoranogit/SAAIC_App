import { useState, type FormEvent } from 'react';
import type { ReserveResponse } from '../../models/reserve.type';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

type CancelarReservaModalProps = {
  reserva: ReserveResponse;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (motivoCancelacion: string) => Promise<boolean>;
};

const CancelarReservaModal = ({
  reserva,
  loading,
  error,
  onClose,
  onConfirm,
}: CancelarReservaModalProps) => {
  const [motivoCancelacion, setMotivoCancelacion] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onConfirm(motivoCancelacion);
  };

  return (
    <Modal open title="Cancelar reserva" onClose={onClose}>
      <form className="user-form cancelar-reserva-form" onSubmit={handleSubmit}>
        <p>
          ¿Confirmas que deseas cancelar la reserva de {reserva.nombreEspacio} del{' '}
          {reserva.fechaInicio}?
        </p>
        <div className="field">
          <label className="field__label" htmlFor="motivoCancelacion">
            Motivo (opcional)
          </label>
          <textarea
            id="motivoCancelacion"
            className="cancelar-reserva-form__motivo"
            name="motivoCancelacion"
            rows={4}
            value={motivoCancelacion}
            onChange={(event) => setMotivoCancelacion(event.currentTarget.value)}
            disabled={loading}
          />
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="user-form__actions">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Volver
          </Button>
          <Button variant="danger" type="submit" disabled={loading}>
            {loading ? 'Cancelando...' : 'Confirmar cancelación'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CancelarReservaModal;
