import { useCallback, useState } from "react";
import type { ApiResponse, PagedRequest, PagedResult } from "../models/Api.types";
import type { ActualizarTipoEspacioRequest, TipoEspacioRequest, TipoEspacioResponse } from "../models/Catalogo.types";
import { actualizarTipoEspacio, crearTipoEspacio, getTiposEspacio } from "../Services/Catalogo/catalogo";

export function useTipoEspacio() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    //useCallback mantiene la misma referencia entre renders, asi se pueden usar dentro de un useEffect
    const GetTiposEspacio = useCallback(async (params: PagedRequest): Promise<ApiResponse<PagedResult<TipoEspacioResponse>> | undefined> => {
        setLoading(true);
        setError(null);

        try {
            const response = await getTiposEspacio(params);
            setLoading(false);
            return response;
        } catch (error) {
            setError((error as Error).message);
            setLoading(false);
            return undefined;
        }

    }, []);
    const CrearTipoEspacio = useCallback(async (dto: TipoEspacioRequest): Promise<ApiResponse<TipoEspacioResponse> | undefined> => {
        setLoading(true);
        setError(null);

        try {
            const response = await crearTipoEspacio(dto);
            setLoading(false);
            return response;
        } catch (error) {
            setError((error as Error).message);
            setLoading(false);
            return undefined;
        }

    }, []);
    const ActualizarTipoEspacio = useCallback(async (id: number, dto: ActualizarTipoEspacioRequest): Promise<ApiResponse<TipoEspacioResponse> | undefined> => {
        setLoading(true);
        setError(null);

        try {
            const response = await actualizarTipoEspacio(id, dto);
            setLoading(false);
            return response;
        } catch (error) {
            setError((error as Error).message);
            setLoading(false);
            return undefined;
        }

    }, []);

    return {
        GetTiposEspacio,
        CrearTipoEspacio,
        ActualizarTipoEspacio,
        loading,
        error
    };
}
