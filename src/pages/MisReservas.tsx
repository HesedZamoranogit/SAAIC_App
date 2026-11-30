import { useEffect, useRef, useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import CancelarReservaModal from "../components/reserve/CancelarReservaModal";
import VerMotivoCancelacionModal from "../components/reserve/VerMotivoCancelacionModal";
import { useMisReservas } from "../hooks/useMisReservas";
import type { ReserveResponse } from "../models/reserve.type";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Table, { type Column } from "../components/ui/Table";
import { useAuth } from "../hooks/useAuth";
import { useEspacio } from "../hooks/useEspacio";
import { TODOS_LOS_REGISTROS } from "../models/Api.types";
import type { EspacioResponse } from "../models/Espacio.types";
import { getUsuarios } from "../Services/Auth/usuarios";

const MisReservas = () => {
    const [reservaSeleccionada, setReservaSeleccionada] = useState<ReserveResponse | null>(null);
    const [reservaMotivo, setReservaMotivo] = useState<ReserveResponse | null>(null);
    const [idUsuario, setIdUsuario] = useState("");
    const [idEspacio, setIdEspacio] = useState("");
    const [espacios, setEspacios] = useState<EspacioResponse[]>([]);
    const [buscandoUsuario, setBuscandoUsuario] = useState(false);
    const [usuarioNoEncontrado, setUsuarioNoEncontrado] = useState(false);
    const [errorUsuario, setErrorUsuario] = useState<string | null>(null);
    const initialFilters = useRef(true);
    const { user } = useAuth();
    const esAdministrador = user?.rol === "Administrador";
    const { GetEspacios, loading: cargandoEspacios, error: errorEspacios } = useEspacio();
    const {
        reservas,
        totalRecords,
        pageNumber,
        totalPages,
        hasPreviousPage,
        hasNextPage,
        cambiarPagina,
        aplicarFiltros,
        cancelar,
        cancelandoId,
        errorCancelacion,
        limpiarErrorCancelacion,
        loading,
        error,
    } = useMisReservas();

    useEffect(() => {
        let active = true;

        GetEspacios(TODOS_LOS_REGISTROS).then((response) => {
            if (active && response?.data) setEspacios(response.data.items);
        });

        return () => {
            active = false;
        };
    }, [GetEspacios]);

    useEffect(() => {
        if (initialFilters.current) {
            if (!idUsuario && !idEspacio) return;
            initialFilters.current = false;
        }

        let active = true;
        const timeout = window.setTimeout(async () => {
            const idInstitucional = esAdministrador ? idUsuario.trim() : "";
            setBuscandoUsuario(false);
            setUsuarioNoEncontrado(false);
            setErrorUsuario(null);

            if (!idInstitucional) {
                aplicarFiltros({ idUsuario: "", idEspacio });
                return;
            }

            setBuscandoUsuario(true);
            try {
                const response = await getUsuarios({
                    PageNumber: 1,
                    PageSize: 10,
                    busqueda: idInstitucional,
                });
                if (!active) return;

                const usuario = response.data?.items.find(
                    (item) => item.idInstitucional.trim() === idInstitucional,
                );
                if (!usuario) {
                    setUsuarioNoEncontrado(true);
                    return;
                }

                aplicarFiltros({ idUsuario: usuario.id, idEspacio });
            } catch (cause: unknown) {
                if (active) {
                    setErrorUsuario(
                        cause instanceof Error
                            ? cause.message
                            : "No se pudo buscar el usuario.",
                    );
                }
            } finally {
                if (active) setBuscandoUsuario(false);
            }
        }, 300);

        return () => {
            active = false;
            window.clearTimeout(timeout);
        };
    }, [aplicarFiltros, esAdministrador, idEspacio, idUsuario]);

    const handleConfirmarCancelacion = async (motivoCancelacion: string) => {
        if (!reservaSeleccionada) return false;

        const cancelada = await cancelar(reservaSeleccionada.id, motivoCancelacion);
        if (cancelada) setReservaSeleccionada(null);
        return cancelada;
    };

    const columns: Column<ReserveResponse>[] = [
        { key: "nombreEspacio", header: "Espacio" },
        { key: "nombreTipoEspacio", header: "Tipo de espacio" },
        { key: "nombreCampus", header: "Campus" },
        { key: "tipoReservaDescripcion", header: "Tipo de reserva" },
        {
            key: "fechaInicio",
            header: "Inicio",
            render: (reserva) => `${reserva.fechaInicio} -> ${reserva.horaInicio}`,
        },
        {
            key: "fechaFin",
            header: "Fin",
            render: (reserva) => `${reserva.fechaFin} -> ${reserva.horaFin}`,
        },
        { key: "estadoDescripcion", header: "Estado" },
        {
            key: "id",
            header: "Acciones",
            render: (reserva) => reserva.estadoDescripcion.toLocaleLowerCase() === "cancelada"
                ? (
                    <Button
                        variant="outline"
                        onClick={() => setReservaMotivo(reserva)}
                    >
                        Ver motivo
                    </Button>
                )
                : (
                    <Button
                        variant="danger"
                        onClick={() => {
                            limpiarErrorCancelacion();
                            setReservaSeleccionada(reserva);
                        }}
                    >
                        Cancelar
                    </Button>
                ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Reservas"
                subtitle="Reservas registradas en el sistema y su estado actual"
            />

            <div className="catalog-filters" role="search" aria-label="Filtrar reservas">
                <Select
                    label="Espacio"
                    name="idEspacio"
                    placeholder="Todos los espacios"
                    options={espacios.map((espacio) => ({
                        value: espacio.id,
                        label: `${espacio.nombre} · ${espacio.nombreTipoEspacio} · ${espacio.nombreCampus}`,
                    }))}
                    value={idEspacio}
                    onChange={(event) => setIdEspacio(event.currentTarget.value)}
                    disabled={cargandoEspacios}
                    error={errorEspacios ?? undefined}
                />
                {esAdministrador && (
                    <Input
                        className="catalog-filters__search"
                        label="Usuario"
                        name="idUsuario"
                        type="search"
                        inputMode="search"
                        autoComplete="off"
                        placeholder="ID institucional de usuario"
                        value={idUsuario}
                        onChange={(event) => setIdUsuario(event.currentTarget.value)}
                    />
                )}
            </div>

            <p aria-live="polite">
                {loading || buscandoUsuario
                    ? "Actualizando lista de reservas..."
                    : usuarioNoEncontrado
                        ? "No se encontró un usuario con ese ID institucional."
                        : `${totalRecords} ${totalRecords === 1 ? "reserva" : "reservas"}`}
            </p>

            {buscandoUsuario ? (
                <p role="status">Buscando usuario...</p>
            ) : errorUsuario ? (
                <p role="alert">{errorUsuario}</p>
            ) : usuarioNoEncontrado ? (
                <p role="status">Verifica el ID institucional e intenta de nuevo.</p>
            ) : loading ? (
                <p role="status">Cargando reservas...</p>
            ) : error ? (
                <p role="alert">{error}</p>
            ) : reservas.length === 0 ? (
                <p>No tienes reservas registradas.</p>
            ) : (
                <>
                    <Table
                        columns={columns}
                        rows={reservas}
                        getRowKey={(reserva) => reserva.id}
                    />

                    {totalPages > 1 && (
                        <nav className="pagination" aria-label="Paginación de reservas">
                            <Button
                                variant="outline"
                                disabled={!hasPreviousPage || loading}
                                onClick={() => cambiarPagina(pageNumber - 1)}
                            >
                                Anterior
                            </Button>

                            <span className="pagination__label" aria-live="polite">
                                Página {pageNumber} de {totalPages}
                            </span>

                            <Button
                                variant="outline"
                                disabled={!hasNextPage || loading}
                                onClick={() => cambiarPagina(pageNumber + 1)}
                            >
                                Siguiente
                            </Button>
                        </nav>
                    )}
                </>
            )}

            {reservaSeleccionada && (
                <CancelarReservaModal
                    reserva={reservaSeleccionada}
                    loading={cancelandoId === reservaSeleccionada.id}
                    error={errorCancelacion}
                    onClose={() => {
                        limpiarErrorCancelacion();
                        setReservaSeleccionada(null);
                    }}
                    onConfirm={handleConfirmarCancelacion}
                />
            )}

            {reservaMotivo && (
                <VerMotivoCancelacionModal
                    reserva={reservaMotivo}
                    onClose={() => setReservaMotivo(null)}
                />
            )}
        </>
    );
};

export default MisReservas;