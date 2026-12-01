import { useCallback, useEffect, useState } from "react";
import type { PagedResult } from "../models/Api.types";
import type { AsistenciaResponse, AsistenciasFiltros } from "../models/asistencia.type";
import { getAsistencias } from "../Services/Asistencia/asistencia";

const PAGE_SIZE = 10;

export function useAsistencias(filtrosIniciales: AsistenciasFiltros = {}) {
  const [pageNumber, setPageNumber] = useState(1);
  const [filtros, setFiltros] = useState<AsistenciasFiltros>(filtrosIniciales);
  const [refreshKey, setRefreshKey] = useState(0);
  const [pageData, setPageData] = useState<PagedResult<AsistenciaResponse> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getAsistencias({
      PageNumber: pageNumber,
      PageSize: PAGE_SIZE,
      ...filtros,
    })
      .then((response) => {
        if (active && response.data) setPageData(response.data);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Error desconocido al obtener las asistencias.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filtros, pageNumber, refreshKey]);

  //useCallback: la página la usa dentro de un useEffect para filtrar automáticamente
  const aplicarFiltros = useCallback((nuevosFiltros: AsistenciasFiltros) => {
    setLoading(true);
    setError(null);
    setFiltros({
      ...nuevosFiltros,
      idUsuario: nuevosFiltros.idUsuario?.trim() || undefined,
      busquedaUsuario: nuevosFiltros.busquedaUsuario?.trim() || undefined,
    });
    setPageNumber(1);
  }, []);

  const cambiarPagina = (nuevaPagina: number) => {
    setLoading(true);
    setError(null);
    setPageNumber(nuevaPagina);
  };

  const recargar = () => {
    setLoading(true);
    setError(null);
    setRefreshKey((current) => current + 1);
  };

  return {
    asistencias: pageData?.items ?? [],
    totalRecords: pageData?.totalRecords ?? 0,
    pageNumber,
    totalPages: pageData?.totalPages ?? 0,
    hasPreviousPage: pageData?.hasPreviousPage ?? false,
    hasNextPage: pageData?.hasNextPage ?? false,
    aplicarFiltros,
    cambiarPagina,
    recargar,
    loading,
    error,
  };
}
