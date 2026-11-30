import { useEspacio } from '../../hooks/useEspacio';
import { ESTADO_ESPACIO, type EspacioRequest, type EspacioResponse } from '../../models/Espacio.types';
import { formatHora } from '../../utils/fecha';
import type { EspacioFormValues } from '../../validations/espacio.validate';
import Modal from '../ui/Modal';
import EspacioForm from './EspacioForm';

//Valores con los que arranca el formulario al registrar un espacio nuevo
const INITIAL_VALUES: EspacioFormValues = {
    nombre: '',
    idTipoEspacio: '',
    idCampus: '',
    horaApertura: '',
    horaCierre: '',
    capacidadMaxima: '',
    estado: String(ESTADO_ESPACIO.Disponible),
};

//Al editar, los inputs trabajan con texto: ids y capacidad como string y las horas como "HH:mm"
const toFormValues = (espacio: EspacioResponse): EspacioFormValues => ({
    nombre: espacio.nombre,
    idTipoEspacio: String(espacio.idTipoEspacio),
    idCampus: String(espacio.idCampus),
    horaApertura: formatHora(espacio.horaApertura),
    horaCierre: formatHora(espacio.horaCierre),
    capacidadMaxima: String(espacio.capacidadMaxima),
    estado: String(espacio.estado),
});

type EspacioModalProps = {
    //null = registrar uno nuevo; con un espacio = editarlo con sus datos
    espacio: EspacioResponse | null;
    onClose: () => void;
    onSuccess: () => void;
};

const EspacioModal = ({ espacio, onClose, onSuccess }: EspacioModalProps) => {
    const { espacio: registrarEspacio, ActualizarEspacio, loading, error } = useEspacio();

    const handleSubmit = async (dto: EspacioRequest) => {
        //"active" no se edita aqui: se conserva el que ya tenia el espacio
        const response = espacio
            ? await ActualizarEspacio(espacio.id, { ...dto, active: espacio.active })
            : await registrarEspacio(dto);

        //Si falla, el hook deja el mensaje en `error` y el modal sigue abierto
        if (response) onSuccess();
    };

    return (
        <Modal open title={espacio ? 'Editar Espacio' : 'Nuevo Espacio'} onClose={onClose}>
            <EspacioForm
                initialValues={espacio ? toFormValues(espacio) : INITIAL_VALUES}
                submitLabel={espacio ? 'Guardar cambios' : 'Registrar espacio'}
                loadingLabel={espacio ? 'Guardando...' : 'Registrando...'}
                loading={loading}
                error={error}
                onSubmit={handleSubmit}
                onCancel={onClose}
            />
        </Modal>
    );
};

export default EspacioModal;
