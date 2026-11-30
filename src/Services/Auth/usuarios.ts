import { api } from "../api";
import { getErrorMessage } from "../apiError";
import type { ApiResponse, PagedRequest, PagedResult } from "../../models/Api.types";
import type { UsuarioResponse } from "../../models/Auth.types";

//GET /Auth/usuarios: usuarios activos del sistema (cualquier usuario con sesion puede pedirlos)
export const getUsuarios = async (
  params: PagedRequest,
): Promise<ApiResponse<PagedResult<UsuarioResponse>>> => {
  try {
    const { data } = await api.get<ApiResponse<PagedResult<UsuarioResponse>>>("/Auth/usuarios", { params });
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudieron obtener los usuarios.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudieron obtener los usuarios."), { cause: error });
  }
};
