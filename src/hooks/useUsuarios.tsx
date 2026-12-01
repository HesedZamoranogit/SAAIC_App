import { useCallback, useEffect, useState } from "react";
import type { PagedResult } from "../models/Api.types";
import type { UsuarioResponse } from "../models/Usuario.types";
import { getUsuarios } from "../Services/Auth/User";

const PAGE_SIZE = 10;

type FiltrosUsuarios = {
  rol: string;
  busqueda: string;
};

//pageSize 0 trae todos los usuarios activos sin paginar (ej. el Select de responsable en Nueva Reserva)
export function useUsuarios(pageSize: number = PAGE_SIZE) {
  const [pageData, setPageData] = useState<PagedResult<UsuarioResponse> | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [filtros, setFiltros] = useState<FiltrosUsuarios>({ rol: "", busqueda: "" });
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getUsuarios({
      PageNumber: pageNumber,
      PageSize: pageSize,
      rol: filtros.rol || undefined,
      busqueda: filtros.busqueda || undefined,
    })
      .then((response) => {
        if (active && response.data) setPageData(response.data);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "No se pudieron obtener los usuarios.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filtros, pageNumber, pageSize, refreshKey]);

  const buscar = useCallback((nuevosFiltros: FiltrosUsuarios) => {
    setLoading(true);
    setError(null);
    setFiltros({
      rol: nuevosFiltros.rol,
      busqueda: nuevosFiltros.busqueda.trim(),
    });
    setPageNumber(1);
    setRefreshKey((current) => current + 1);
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
    usuarios: pageData?.items ?? [],
    totalRecords: pageData?.totalRecords ?? 0,
    pageNumber,
    totalPages: pageData?.totalPages ?? 0,
    hasPreviousPage: pageData?.hasPreviousPage ?? false,
    hasNextPage: pageData?.hasNextPage ?? false,
    cambiarPagina,
    buscar,
    recargar,
    loading,
    error,
  };
}
