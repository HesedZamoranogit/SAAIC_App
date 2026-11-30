import { api } from "../api";
import { getErrorMessage } from "../apiError";
import type { ApiResponse, PagedRequest, PagedResult } from "../../models/Api.types";
import type {
  ActualizarCampusRequest,
  ActualizarTipoEspacioRequest,
  CampusRequest,
  CampusResponse,
  TipoEspacioRequest,
  TipoEspacioResponse,
} from "../../models/Catalogo.types";

export const getCampuses = async (
  params: PagedRequest,
): Promise<ApiResponse<PagedResult<CampusResponse>>> => {
  try {
    const { data } = await api.get<ApiResponse<PagedResult<CampusResponse>>>(
      "/Catalogos/campuses",
      { params },
    );
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudieron obtener los campus.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudieron obtener los campus."), { cause: error });
  }
};

export const getTiposEspacio = async (
  params: PagedRequest,
): Promise<ApiResponse<PagedResult<TipoEspacioResponse>>> => {
  try {
    const { data } = await api.get<ApiResponse<PagedResult<TipoEspacioResponse>>>(
      "/Catalogos/tipos-espacio",
      { params },
    );
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudieron obtener los tipos de espacio.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudieron obtener los tipos de espacio."), { cause: error });
  }
};

//Solo administrador (la API tambien lo exige)
export const crearCampus = async (dto: CampusRequest): Promise<ApiResponse<CampusResponse>> => {
  try {
    const { data } = await api.post<ApiResponse<CampusResponse>>("/Catalogos/campuses", dto);
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudo crear el campus.");
    }

    return data;
  } catch (error) {
    //getErrorMessage rescata el mensaje de la API (ej. "Ya existe un campus con el nombre...")
    throw new Error(getErrorMessage(error, "No se pudo crear el campus."), { cause: error });
  }
};

//Solo administrador (la API tambien lo exige)
export const actualizarCampus = async (
  id: number,
  dto: ActualizarCampusRequest,
): Promise<ApiResponse<CampusResponse>> => {
  try {
    const { data } = await api.put<ApiResponse<CampusResponse>>(`/Catalogos/campuses/${id}`, dto);
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudo actualizar el campus.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudo actualizar el campus."), { cause: error });
  }
};

//Solo administrador (la API tambien lo exige)
export const crearTipoEspacio = async (dto: TipoEspacioRequest): Promise<ApiResponse<TipoEspacioResponse>> => {
  try {
    const { data } = await api.post<ApiResponse<TipoEspacioResponse>>("/Catalogos/tipos-espacio", dto);
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudo crear el tipo de espacio.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudo crear el tipo de espacio."), { cause: error });
  }
};

//Solo administrador (la API tambien lo exige)
export const actualizarTipoEspacio = async (
  id: number,
  dto: ActualizarTipoEspacioRequest,
): Promise<ApiResponse<TipoEspacioResponse>> => {
  try {
    const { data } = await api.put<ApiResponse<TipoEspacioResponse>>(`/Catalogos/tipos-espacio/${id}`, dto);
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudo actualizar el tipo de espacio.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudo actualizar el tipo de espacio."), { cause: error });
  }
};
