import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import plusIcon from '../assets/icons/plus.svg';
import EspacioCard from '../components/catalog/EspacioCard';
import EspacioFiltros from '../components/catalog/EspacioFiltros';
import EspacioModal from '../components/espacio/EspacioModal';
import PageHeader from '../components/layout/PageHeader';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import { useAuth } from '../hooks/useAuth';
import { useEspacio } from '../hooks/useEspacio';
import { TODOS_LOS_REGISTROS } from '../models/Api.types';
import type { EspacioResponse } from '../models/Espacio.types';

//Compara sin mayusculas ni acentos: "salon" encuentra "Salón"
const normalizar = (texto: string) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const Consultar = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const esAdmin = user?.rol === 'Administrador';

    const { GetEspacios, error } = useEspacio();
    //null mientras no llega la primera respuesta
    const [espacios, setEspacios] = useState<EspacioResponse[] | null>(null);

    //Filtros: campus elegido ('' = todos) y texto del buscador
    const [idCampus, setIdCampus] = useState('');
    const [busqueda, setBusqueda] = useState('');

    //Modal de espacio: espacioEditar es null al registrar uno nuevo y el espacio elegido al editar
    const [modalOpen, setModalOpen] = useState(false);
    const [espacioEditar, setEspacioEditar] = useState<EspacioResponse | null>(null);
    //Aviso que queda en la pagina al guardar
    const [aviso, setAviso] = useState<{ titulo: string; mensaje: string } | null>(null);

    //Los campus del filtro salen de los propios espacios (cada uno trae su campus): asi no hay otra consulta
    //y no aparece un campus que no tenga ningun espacio
    const campuses = useMemo(() => {
        const porId = new Map((espacios ?? []).map((espacio) => [espacio.idCampus, espacio.nombreCampus]));

        return [...porId]
            .map(([id, nombre]) => ({ id, nombre }))
            .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    }, [espacios]);

    //Al abrir el catalogo se piden todos los espacios activos
    useEffect(() => {
        const cargarEspacios = async () => {
            const response = await GetEspacios(TODOS_LOS_REGISTROS);
            setEspacios(response?.data?.items ?? []);
        };

        cargarEspacios();
    }, [GetEspacios]);

    //"Nuevo Espacio" abre el modal vacio (null); "Editar" lo abre con los datos del espacio
    const abrirModal = (espacio: EspacioResponse | null) => {
        setAviso(null);
        setEspacioEditar(espacio);
        setModalOpen(true);
    };

    //Al guardar se cierra el modal y se vuelve a pedir la lista para que se vea el cambio
    const handleEspacioGuardado = async () => {
        setModalOpen(false);
        setAviso(
            espacioEditar
                ? { titulo: 'Espacio actualizado', mensaje: 'Los cambios del espacio se guardaron correctamente.' }
                : { titulo: 'Espacio registrado', mensaje: 'El espacio se registró correctamente.' },
        );

        const response = await GetEspacios(TODOS_LOS_REGISTROS);
        setEspacios(response?.data?.items ?? []);
    };

    //La pantalla de reserva recibe el espacio elegido por query string
    const handleReservar = (espacio: EspacioResponse) => {
        navigate(`/reservas/nueva?espacio=${espacio.id}`);
    };

    const renderEspacios = () => {
        if (error) {
            return (
                <div className="catalog-placeholder catalog-placeholder--error" role="alert">
                    {error}
                </div>
            );
        }

        if (!espacios) {
            return (
                <div className="catalog-placeholder" role="status">
                    Cargando espacios...
                </div>
            );
        }

        if (espacios.length === 0) {
            return <div className="catalog-placeholder">Aún no hay espacios registrados.</div>;
        }

        //El buscador mira el nombre, que es donde va el numero ("Aula 7")
        const termino = normalizar(busqueda.trim());
        const espaciosFiltrados = espacios.filter(
            (espacio) =>
                (!idCampus || espacio.idCampus === Number(idCampus)) && normalizar(espacio.nombre).includes(termino),
        );

        if (espaciosFiltrados.length === 0) {
            return (
                <div className="catalog-placeholder" role="status">
                    No hay espacios que coincidan con tu búsqueda.
                </div>
            );
        }

        return (
            <ul className="catalog-grid" role="list">
                {espaciosFiltrados.map((espacio) => (
                    <li key={espacio.id}>
                        {/* El menu de los 3 puntos (editar) es solo del administrador; la API tambien lo exige */}
                        <EspacioCard
                            espacio={espacio}
                            onReservar={handleReservar}
                            onEditar={esAdmin ? abrirModal : undefined}
                        />
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <>
            <PageHeader
                title="Consultar Espacios"
                subtitle="Consulta los espacios disponibles y solicita tu reserva"
                actions={
                    //Solo el administrador puede registrar espacios (la API tambien lo exige)
                    esAdmin && (
                        <Button onClick={() => abrirModal(null)}>
                            <Icon src={plusIcon} />
                            Nuevo Espacio
                        </Button>
                    )
                }
            />

            {aviso && (
                <div className="user-notice user-notice--success" role="status">
                    <span className="user-notice__icon" aria-hidden="true">✓</span>
                    <div>
                        <p className="user-notice__title">{aviso.titulo}</p>
                        <p className="user-notice__message">{aviso.mensaje}</p>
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

            {/* Los filtros solo tienen sentido cuando ya hay espacios que filtrar */}
            {!error && espacios && espacios.length > 0 && (
                <EspacioFiltros
                    campuses={campuses}
                    idCampus={idCampus}
                    busqueda={busqueda}
                    onIdCampusChange={setIdCampus}
                    onBusquedaChange={setBusqueda}
                />
            )}

            <section aria-label="Espacios disponibles">{renderEspacios()}</section>

            {modalOpen && (
                <EspacioModal espacio={espacioEditar} onClose={() => setModalOpen(false)} onSuccess={handleEspacioGuardado} />
            )}
        </>
    );
}

export default Consultar;
