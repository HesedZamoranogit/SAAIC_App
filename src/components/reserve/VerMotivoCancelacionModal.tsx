import type { ReserveResponse } from '../../models/reserve.type';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

type VerMotivoCancelacionModalProps = {
  reserva: ReserveResponse;
  onClose: () => void;
};

const VerMotivoCancelacionModal = ({
  reserva,
  onClose,
}: VerMotivoCancelacionModalProps) => (
  <Modal open title="Motivo de cancelación" onClose={onClose}>
    <div className="user-form ver-motivo-cancelacion">
      <p>
        {reserva.nombreEspacio} · {reserva.fechaInicio}
      </p>
      <p>{reserva.motivoCancelacion?.trim() || 'No se indicó un motivo para esta cancelación.'}</p>
      <div className="user-form__actions">
        <Button variant="outline" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  </Modal>
);

export default VerMotivoCancelacionModal;
