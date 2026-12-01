import { useEffect, useState } from 'react';
import plusIcon from '../../assets/icons/plus.svg';
import { useCampus } from '../../hooks/useCampus';
import type { PagedResult } from '../../models/Api.types';
import type { CampusResponse } from '../../models/Catalogo.types';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import Pagination from '../ui/Pagination';
import Table, { type Column } from '../ui/Table';
import { TabsActions } from '../ui/Tabs';
import CampusModal from './CampusModal';

//Registros por pagina (el mismo valor por defecto que usa la API)
const PAGE_SIZE = 10;

//Pestaña "Campus" de Catalogos: tabla paginada + "+ Nuevo"; crear y editar se hace en el modal
const CampusTab = () => {
    const { GetCampuses, loading, error } = useCampus();
    const [pageNumber, setPageNumber] = useState(1);
    //null mientras no llega la primera respuesta
    const [pagina, setPagina] = useState<PagedResult<CampusResponse> | null>(null);

    //Modal: campusEditar es null al registrar uno nuevo y el campus elegido al editar
    const [modalOpen, setModalOpen] = useState(false);
    const [campusEditar, setCampusEditar] = useState<CampusResponse | null>(null);
    //Aviso que queda arriba de la tabla al guardar
    const [aviso, setAviso] = useState<string | null>(null);

    //La API pagina los campus activos: se pide la pagina actual al abrir la pestaña y al cambiar de pagina
    useEffect(() => {
        const cargarCampuses = async () => {
            const response = await GetCampuses({ pageNumber, pageSize: PAGE_SIZE });
            setPagina(response?.data ?? null);
        };

        cargarCampuses();
    }, [GetCampuses, pageNumber]);

    const abrirModal = (campus: CampusResponse | null) => {
        setAviso(null);
        setCampusEditar(campus);
        setModalOpen(true);
    };

    //Al guardar se cierra el modal y se vuelve a pedir la pagina actual para que se vea el cambio
    const handleGuardado = async () => {
        setModalOpen(false);
        setAviso(campusEditar ? 'Campus actualizado' : 'Campus registrado');

        const response = await GetCampuses({ pageNumber, pageSize: PAGE_SIZE });
        setPagina(response?.data ?? null);
    };

    //La columna de acciones usa la llave "id" porque Table pide una propiedad de la fila
    const columns: Column<CampusResponse>[] = [
        { key: 'nombre', header: 'Nombre' },
        { key: 'codigo', header: 'Código' },
        { key: 'direccion', header: 'Dirección' },
        {
            key: 'id',
            header: 'Acciones',
            render: (campus) => (
                <Button variant="outline" aria-label={`Editar ${campus.nombre}`} onClick={() => abrirModal(campus)}>
                    Editar
                </Button>
            ),
        },
    ];

    const renderTabla = () => {
        if (error) {
            return (
                <div className="catalog-placeholder catalog-placeholder--error" role="alert">
                    {error}
                </div>
            );
        }

        if (!pagina) {
            return (
                <div className="catalog-placeholder" role="status">
                    Cargando campus...
                </div>
            );
        }

        if (pagina.items.length === 0) {
            return <div className="catalog-placeholder">Aún no hay campus registrados.</div>;
        }

        //Al cambiar de pagina la tabla anterior se queda visible hasta que llega la nueva
        return (
            <>
                <Table columns={columns} rows={pagina.items} getRowKey={(campus) => campus.id} />
                <Pagination
                    label="Paginación de campus"
                    pagina={pagina}
                    disabled={loading}
                    onPageChange={setPageNumber}
                />
            </>
        );
    };

    return (
        <>
            {/* Se muestra en la fila de las pestañas, a la derecha */}
            <TabsActions>
                <Button onClick={() => abrirModal(null)}>
                    <Icon src={plusIcon} />
                    Nuevo
                </Button>
            </TabsActions>

            {aviso && (
                <div className="user-notice user-notice--success" role="status">
                    <span className="user-notice__icon" aria-hidden="true">✓</span>
                    <div>
                        <p className="user-notice__title">{aviso}</p>
                        <p className="user-notice__message">Los cambios se guardaron correctamente.</p>
                    </div>
                    <button
                        type="button"
                        className="user-notice__dismiss"
                        aria-label="Cerrar mensaje"
                        onClick={() => setAviso(null)}
                    >
                        ×
                    </button>
                </div>
            )}

            {renderTabla()}

            {modalOpen && (
                <CampusModal campus={campusEditar} onClose={() => setModalOpen(false)} onSuccess={handleGuardado} />
            )}
        </>
    );
};

export default CampusTab;
