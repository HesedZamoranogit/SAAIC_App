import type { ApiResponse, PagedResult } from "../../models/Api.types";
import type { UsuarioResponse, UsuariosQuery } from "../../models/Usuario.types";
import { api } from "../api";
import { getErrorMessage } from "../apiError";

export const getUsuarios = async (
  params: UsuariosQuery,
): Promise<ApiResponse<PagedResult<UsuarioResponse>>> => {
  const pageSize = params.PageSize ?? 10;
  const pageNumber = params.PageNumber ?? 1;
  try {
    //pageSize 0 le pide a la API todos los usuarios activos, sin paginar
    const { data } = await api.get<ApiResponse<PagedResult<UsuarioResponse>>>("/Auth/usuarios", {
      params: { pageNumber, pageSize, rol: params.rol, busqueda: params.busqueda },
    });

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