import type { ApiResponse, PagedResult } from "../../models/Api.types";
import type { UsuarioResponse, UsuariosQuery } from "../../models/Usuario.types";
import { api } from "../api";
import { getErrorMessage } from "../apiError";

export const getUsuarios = async (
  params: UsuariosQuery,
): Promise<ApiResponse<PagedResult<UsuarioResponse>>> => {
  try {
    const { data } = await api.get<ApiResponse<PagedResult<UsuarioResponse>>>(
      "/Auth/usuarios",
      { params },
    );

    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudieron obtener los usuarios.");
    }

    return data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, "No se pudieron obtener los usuarios."),
      { cause: error },
    );
  }
};
