import { useCallback, useState } from "react";
import type { ApiResponse, PagedRequest, PagedResult } from "../models/Api.types";
import type { ActualizarCampusRequest, CampusRequest, CampusResponse } from "../models/Catalogo.types";
import { actualizarCampus, crearCampus, getCampuses } from "../Services/Catalogo/catalogo";

export function useCampus() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    //useCallback mantiene la misma referencia entre renders, asi se pueden usar dentro de un useEffect
    const GetCampuses = useCallback(async (params: PagedRequest): Promise<ApiResponse<PagedResult<CampusResponse>> | undefined> => {
        setLoading(true);
        setError(null);

        try {
            const response = await getCampuses(params);
            setLoading(false);
            return response;
        } catch (error) {
            setError((error as Error).message);
            setLoading(false);
            return undefined;
        }

    }, []);
    const CrearCampus = useCallback(async (dto: CampusRequest): Promise<ApiResponse<CampusResponse> | undefined> => {
        setLoading(true);
        setError(null);

        try {
            const response = await crearCampus(dto);
            setLoading(false);
            return response;
        } catch (error) {
            setError((error as Error).message);
            setLoading(false);
            return undefined;
        }

    }, []);
    const ActualizarCampus = useCallback(async (id: number, dto: ActualizarCampusRequest): Promise<ApiResponse<CampusResponse> | undefined> => {
        setLoading(true);
        setError(null);

        try {
            const response = await actualizarCampus(id, dto);
            setLoading(false);
            return response;
        } catch (error) {
            setError((error as Error).message);
            setLoading(false);
            return undefined;
        }

    }, []);

    return {
        GetCampuses,
        CrearCampus,
        ActualizarCampus,
        loading,
        error
    };
}
