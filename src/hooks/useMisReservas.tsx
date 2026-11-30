import { useCallback, useEffect, useState } from "react";
import type { PagedResult } from "../models/Api.types";
import type { ReserveResponse } from "../models/reserve.type";
import {cancelarReserva as cancelarReservaRequest, getMisReservas} from "../Services/Reserve/reserve";


const PAGE_SIZE = 10; // Tamaño de página fijo para la paginación ESTO PUEDE CAMBIAR

type FiltrosReservas = {
  idUsuario: string;
  idEspacio: string;
};

export function useMisReservas() {
    const [pageNumber, setPageNumber] = useState(1);
  const [filtros, setFiltros] = useState<FiltrosReservas>({ idUsuario: "", idEspacio: "" });
  const [refreshKey, setRefreshKey] = useState(0);
  const [pageData, setPageData] =
    useState<PagedResult<ReserveResponse> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [cancelandoId, setCancelandoId] = useState<number | null>(null);
    const [errorCancelacion, setErrorCancelacion] = useState<string | null>(null);

    useEffect(() => {
        let active = true;

        getMisReservas({
            PageNumber: pageNumber,
            PageSize: PAGE_SIZE,
            idUsuario: filtros.idUsuario || undefined,
            idEspacio: filtros.idEspacio ? Number(filtros.idEspacio) : undefined,
        })
        .then((response) => {
            if(active && response.data) setPageData(response.data);
        })
        .catch((error: unknown) => {
            if(active){
                setError(
                    error instanceof Error
                    ? error.message
                    : "Error desconocido al obtener las reservas"
                );
            }    
        })
        .finally(() => {
            if(active) setLoading(false);  

        });

        return () => {
            active = false;
        };
    }, [filtros, pageNumber, refreshKey]);

    const aplicarFiltros = useCallback((nuevosFiltros: FiltrosReservas) => {
        setLoading(true);
        setError(null);
        setFiltros({
            idUsuario: nuevosFiltros.idUsuario.trim(),
            idEspacio: nuevosFiltros.idEspacio,
        });
        setPageNumber(1);
        setRefreshKey((current) => current + 1);
    }, []);

    const cambiarPagina = (nuevaPagina: number) => {
        setLoading(true);
        setError(null);
        setPageNumber(nuevaPagina);
    };

    const cancelar = async (id: number, motivoCancelacion: string): Promise<boolean> => {
        setCancelandoId(id);
        setErrorCancelacion(null);

        try {
            const motivo = motivoCancelacion.trim();
            await cancelarReservaRequest(id, motivo ? { motivoCancelacion: motivo } : {});
            setLoading(true);
            setError(null);
            setRefreshKey((current) => current + 1);
            return true;
        } catch (cause: unknown) {
            setErrorCancelacion(
                cause instanceof Error
                    ? cause.message
                    : "No se pudo cancelar la reserva."
            );
            return false;
        } finally {
            setCancelandoId(null);
        }
    };

    const limpiarErrorCancelacion = () => setErrorCancelacion(null);

    const recargar = () => {
        setLoading(true);
        setError(null);
        setRefreshKey((current) => current + 1);
    };

    return { reservas: pageData?.items ?? [],
    totalRecords: pageData?.totalRecords ?? 0,
    pageNumber,
    totalPages: pageData?.totalPages ?? 0,
    hasPreviousPage: pageData?.hasPreviousPage ?? false,
    hasNextPage: pageData?.hasNextPage ?? false,
    cambiarPagina,
    aplicarFiltros,
    cancelar,
    cancelandoId,
    errorCancelacion,
    limpiarErrorCancelacion,
    recargar,
    loading,
    error, };
}