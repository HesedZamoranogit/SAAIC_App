import type { ApiResponse, PagedResult } from "../../models/Api.types";
import type {
  AsistenciaHoyResponse,
  AsistenciaResponse,
  AsistenciasQuery,
  ConfiguracionAsistenciaRequest,
  ConfiguracionSistemaResponse,
  JustificarAsistenciaRequest,
} from "../../models/asistencia.type";
import { api } from "../api";
import { getErrorMessage } from "../apiError";

export const getAsistencias = async (
  params: AsistenciasQuery,
): Promise<ApiResponse<PagedResult<AsistenciaResponse>>> => {
  try {
    const { data } = await api.get<ApiResponse<PagedResult<AsistenciaResponse>>>(
      "/Asistencias",
      { params },
    );
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudieron obtener las asistencias.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudieron obtener las asistencias."), { cause: error });
  }
};

export const getAsistenciasDeHoy = async (): Promise<ApiResponse<AsistenciaHoyResponse[]>> => {
  try {
    const { data } = await api.get<ApiResponse<AsistenciaHoyResponse[]>>("/Asistencias/hoy");
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudieron obtener los eventos de hoy.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudieron obtener los eventos de hoy."), { cause: error });
  }
};

//La API valida la ventana de tiempo; si no se puede marcar, getErrorMessage trae su motivo
export const registrarEntrada = async (
  idReserva: number,
): Promise<ApiResponse<AsistenciaResponse>> => {
  try {
    const { data } = await api.post<ApiResponse<AsistenciaResponse>>(
      `/Asistencias/reserva/${idReserva}/entrada`,
    );
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudo registrar la entrada.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudo registrar la entrada."), { cause: error });
  }
};

export const registrarSalida = async (
  idReserva: number,
): Promise<ApiResponse<AsistenciaResponse>> => {
  try {
    const { data } = await api.post<ApiResponse<AsistenciaResponse>>(
      `/Asistencias/reserva/${idReserva}/salida`,
    );
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudo registrar la salida.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudo registrar la salida."), { cause: error });
  }
};

export const getConfiguracionSistema = async (): Promise<ApiResponse<ConfiguracionSistemaResponse>> => {
  try {
    const { data } = await api.get<ApiResponse<ConfiguracionSistemaResponse>>("/Asistencias/configuracion");
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudo obtener la configuración.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudo obtener la configuración."), { cause: error });
  }
};

export const actualizarConfiguracionAsistencia = async (
  dto: ConfiguracionAsistenciaRequest,
): Promise<ApiResponse<ConfiguracionSistemaResponse>> => {
  try {
    const { data } = await api.put<ApiResponse<ConfiguracionSistemaResponse>>(
      "/Asistencias/configuracion/tolerancia",
      dto,
    );
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudo guardar la configuración.");
    }

    return data;
  } catch (error) {
    //getErrorMessage trae la validación de la API (ej. "debe estar entre 0 y 120 minutos")
    throw new Error(getErrorMessage(error, "No se pudo guardar la configuración."), { cause: error });
  }
};

//El responsable justifica las suyas y un administrador cualquiera; la API valida permisos y estado
export const justificarAsistencia = async (
  idReserva: number,
  dto: JustificarAsistenciaRequest,
): Promise<ApiResponse<AsistenciaResponse>> => {
  try {
    const { data } = await api.post<ApiResponse<AsistenciaResponse>>(
      `/Asistencias/reserva/${idReserva}/justificar`,
      dto,
    );
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "No se pudo justificar la asistencia.");
    }

    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "No se pudo justificar la asistencia."), { cause: error });
  }
};
