import { api } from '../api';
import { getErrorMessage } from '../apiError';
import type { ApiResponse } from '../../models/Api.types';
import type { RecuperarPasswordRequest, RestablecerPasswordRequest } from '../../models/Auth.types';

export const recuperarPassword = async (email: string): Promise<ApiResponse<unknown>> => {
  try {
    const request: RecuperarPasswordRequest = { email };
    const { data } = await api.post<ApiResponse<unknown>>('/Auth/recuperar-password', request);
    if (!data.success) {
      throw new Error(data.message ?? 'No se pudo enviar el código de recuperación.');
    }
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'No se pudo enviar el código de recuperación.'), { cause: error });
  }
};

export const restablecerPassword = async (
  request: RestablecerPasswordRequest,
): Promise<ApiResponse<unknown>> => {
  try {
    const { data } = await api.post<ApiResponse<unknown>>('/Auth/restablecer-password', request);
    if (!data.success) {
      throw new Error(data.message ?? 'No se pudo cambiar la contraseña.');
    }
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'No se pudo cambiar la contraseña.'), { cause: error });
  }
};
