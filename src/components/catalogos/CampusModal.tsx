import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { useCampus } from '../../hooks/useCampus';
import type { CampusRequest, CampusResponse } from '../../models/Catalogo.types';
import {
    CODIGO_CAMPUS_MAX,
    DIRECCION_CAMPUS_MAX,
    NOMBRE_CAMPUS_MAX,
    validateCampus,
    type CampusFieldErrors,
    type CampusFormValues,
} from '../../validations/catalogo.validate';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';

//Los inputs trabajan con texto: lo que llega null se muestra vacio
const toFormValues = (campus: CampusResponse | null): CampusFormValues => ({
    nombre: campus?.nombre ?? '',
    codigo: campus?.codigo ?? '',
    direccion: campus?.direccion ?? '',
});

type CampusModalProps = {
    //null = registrar uno nuevo; con un campus = editarlo con sus datos
    campus: CampusResponse | null;
    onClose: () => void;
    onSuccess: () => void;
};

const CampusModal = ({ campus, onClose, onSuccess }: CampusModalProps) => {
    const { CrearCampus, ActualizarCampus, loading, error } = useCampus();

    const [values, setValues] = useState<CampusFormValues>(() => toFormValues(campus));
    const [fieldErrors, setFieldErrors] = useState<CampusFieldErrors>({});

    const handleChange = (field: keyof CampusFormValues) => (e: ChangeEvent<HTMLInputElement>) => {
        setValues((prev) => ({ ...prev, [field]: e.target.value }));
        setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading) return;

        const errors = validateCampus(values);
        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        //Los campos opcionales vacios se mandan como null para no guardar texto vacio
        const dto: CampusRequest = {
            nombre: values.nombre.trim(),
            codigo: values.codigo.trim() || null,
            direccion: values.direccion.trim() || null,
        };

        //"active" no se edita aqui: se conserva el que ya tenia el campus
        const response = campus
            ? await ActualizarCampus(campus.id, { ...dto, active: campus.active })
            : await CrearCampus(dto);

        //Si falla, el hook deja el mensaje en `error` y el modal sigue abierto
        if (response) onSuccess();
    };

    return (
        <Modal open title={campus ? 'Editar Campus' : 'Nuevo Campus'} onClose={onClose}>
            <form className="form-card" onSubmit={handleSubmit} noValidate aria-busy={loading}>
                <div className="form-grid">
                    <Input
                        label="Nombre"
                        name="nombre"
                        placeholder="Ej. Nainari"
                        maxLength={NOMBRE_CAMPUS_MAX}
                        required
                        value={values.nombre}
                        onChange={handleChange('nombre')}
                        error={fieldErrors.nombre}
                        disabled={loading}
                    />
                    <Input
                        label="Código (opcional)"
                        name="codigo"
                        placeholder="Ej. NAI"
                        maxLength={CODIGO_CAMPUS_MAX}
                        value={values.codigo}
                        onChange={handleChange('codigo')}
                        error={fieldErrors.codigo}
                        disabled={loading}
                    />
                    <Input
                        className="form-grid__full"
                        label="Dirección (opcional)"
                        name="direccion"
                        placeholder="Calle, número y colonia"
                        maxLength={DIRECCION_CAMPUS_MAX}
                        value={values.direccion}
                        onChange={handleChange('direccion')}
                        error={fieldErrors.direccion}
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
                        {loading ? 'Guardando...' : campus ? 'Guardar cambios' : 'Registrar campus'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default CampusModal;
