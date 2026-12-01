import { useEffect, useState } from 'react';
import plusIcon from '../../assets/icons/plus.svg';
import { useTipoEspacio } from '../../hooks/useTipoEspacio';
import type { PagedResult } from '../../models/Api.types';
import type { TipoEspacioResponse } from '../../models/Catalogo.types';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import Pagination from '../ui/Pagination';
import Table, { type Column } from '../ui/Table';
import { TabsActions } from '../ui/Tabs';
import TipoEspacioModal from './TipoEspacioModal';

//Registros por pagina (el mismo valor por defecto que usa la API)
const PAGE_SIZE = 10;

//Pestaña "Tipos de espacio" de Catalogos: tabla paginada + "+ Nuevo"; crear y editar se hace en el modal
const TiposEspacioTab = () => {
    const { GetTiposEspacio, loading, error } = useTipoEspacio();
    const [pageNumber, setPageNumber] = useState(1);
    //null mientras no llega la primera respuesta
    const [pagina, setPagina] = useState<PagedResult<TipoEspacioResponse> | null>(null);

    //Modal: tipoEditar es null al registrar uno nuevo y el tipo elegido al editar
    const [modalOpen, setModalOpen] = useState(false);
    const [tipoEditar, setTipoEditar] = useState<TipoEspacioResponse | null>(null);
    //Aviso que queda arriba de la tabla al guardar
    const [aviso, setAviso] = useState<string | null>(null);

    //La API pagina los tipos activos: se pide la pagina actual al abrir la pestaña y al cambiar de pagina
    useEffect(() => {
        const cargarTipos = async () => {
            const response = await GetTiposEspacio({ pageNumber, pageSize: PAGE_SIZE });
            setPagina(response?.data ?? null);
        };

        cargarTipos();
    }, [GetTiposEspacio, pageNumber]);

    const abrirModal = (tipo: TipoEspacioResponse | null) => {
        setAviso(null);
        setTipoEditar(tipo);
        setModalOpen(true);
    };

    //Al guardar se cierra el modal y se vuelve a pedir la pagina actual para que se vea el cambio
    const handleGuardado = async () => {
        setModalOpen(false);
        setAviso(tipoEditar ? 'Tipo de espacio actualizado' : 'Tipo de espacio registrado');

        const response = await GetTiposEspacio({ pageNumber, pageSize: PAGE_SIZE });
        setPagina(response?.data ?? null);
    };

    //La columna de acciones usa la llave "id" porque Table pide una propiedad de la fila
    const columns: Column<TipoEspacioResponse>[] = [
        { key: 'nombre', header: 'Nombre' },
        { key: 'descripcion', header: 'Descripción' },
        {
            key: 'id',
            header: 'Acciones',
            render: (tipo) => (
                <Button variant="outline" aria-label={`Editar ${tipo.nombre}`} onClick={() => abrirModal(tipo)}>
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
                    Cargando tipos de espacio...
                </div>
            );
        }

        if (pagina.items.length === 0) {
            return <div className="catalog-placeholder">Aún no hay tipos de espacio registrados.</div>;
        }

        //Al cambiar de pagina la tabla anterior se queda visible hasta que llega la nueva
        return (
            <>
                <Table columns={columns} rows={pagina.items} getRowKey={(tipo) => tipo.id} />
                <Pagination
                    label="Paginación de tipos de espacio"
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
                <TipoEspacioModal tipo={tipoEditar} onClose={() => setModalOpen(false)} onSuccess={handleGuardado} />
            )}
        </>
    );
};

export default TiposEspacioTab;
