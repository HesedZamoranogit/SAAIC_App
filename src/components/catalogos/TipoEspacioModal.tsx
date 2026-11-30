import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { useTipoEspacio } from '../../hooks/useTipoEspacio';
import type { TipoEspacioRequest, TipoEspacioResponse } from '../../models/Catalogo.types';
import {
    DESCRIPCION_TIPO_ESPACIO_MAX,
    NOMBRE_TIPO_ESPACIO_MAX,
    validateTipoEspacio,
    type TipoEspacioFieldErrors,
    type TipoEspacioFormValues,
} from '../../validations/catalogo.validate';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';

//Los inputs trabajan con texto: lo que llega null se muestra vacio
const toFormValues = (tipo: TipoEspacioResponse | null): TipoEspacioFormValues => ({
    nombre: tipo?.nombre ?? '',
    descripcion: tipo?.descripcion ?? '',
});

type TipoEspacioModalProps = {
    //null = registrar uno nuevo; con un tipo = editarlo con sus datos
    tipo: TipoEspacioResponse | null;
    onClose: () => void;
    onSuccess: () => void;
};

const TipoEspacioModal = ({ tipo, onClose, onSuccess }: TipoEspacioModalProps) => {
    const { CrearTipoEspacio, ActualizarTipoEspacio, loading, error } = useTipoEspacio();

    const [values, setValues] = useState<TipoEspacioFormValues>(() => toFormValues(tipo));
    const [fieldErrors, setFieldErrors] = useState<TipoEspacioFieldErrors>({});

    const handleChange = (field: keyof TipoEspacioFormValues) => (e: ChangeEvent<HTMLInputElement>) => {
        setValues((prev) => ({ ...prev, [field]: e.target.value }));
        setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading) return;

        const errors = validateTipoEspacio(values);
        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        //La descripcion vacia se manda como null para no guardar texto vacio
        const dto: TipoEspacioRequest = {
            nombre: values.nombre.trim(),
            descripcion: values.descripcion.trim() || null,
        };

        //"active" no se edita aqui: se conserva el que ya tenia el tipo
        const response = tipo
            ? await ActualizarTipoEspacio(tipo.id, { ...dto, active: tipo.active })
            : await CrearTipoEspacio(dto);

        //Si falla, el hook deja el mensaje en `error` y el modal sigue abierto
        if (response) onSuccess();
    };

    return (
        <Modal open title={tipo ? 'Editar Tipo de Espacio' : 'Nuevo Tipo de Espacio'} onClose={onClose}>
            <form className="form-card" onSubmit={handleSubmit} noValidate aria-busy={loading}>
                <div className="form-grid">
                    <Input
                        className="form-grid__full"
                        label="Nombre"
                        name="nombre"
                        placeholder="Ej. Aula"
                        maxLength={NOMBRE_TIPO_ESPACIO_MAX}
                        required
                        value={values.nombre}
                        onChange={handleChange('nombre')}
                        error={fieldErrors.nombre}
                        disabled={loading}
                    />
                    <Input
                        className="form-grid__full"
                        label="Descripción (opcional)"
                        name="descripcion"
                        placeholder="Ej. Salón con pizarrón y proyector"
                        maxLength={DESCRIPCION_TIPO_ESPACIO_MAX}
                        value={values.descripcion}
                        onChange={handleChange('descripcion')}
                        error={fieldErrors.descripcion}
                        disabled={loading}
                    />
                </div>

                {error && (
                    <p className="form-error" role="alert">
                        {error}
                    </p>
                )}

                <div className="form-actions">
                    <Button variant="outline" size="lg" onClick={onClose} disabled={loading}>
                        Cancelar
                    </Button>
                    <Button type="submit" size="lg" disabled={loading}>
                        {loading ? 'Guardando...' : tipo ? 'Guardar cambios' : 'Registrar tipo'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default TipoEspacioModal;
