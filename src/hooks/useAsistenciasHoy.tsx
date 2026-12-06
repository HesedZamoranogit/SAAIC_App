import { useEffect, useState } from "react";
import type { AsistenciaHoyResponse } from "../models/asistencia.type";
import {
  getAsistenciasDeHoy,
  registrarEntrada,
  registrarSalida,
} from "../Services/Asistencia/asistencia";

//Cada minuto se vuelve a pedir a la API, para que los botones se habiliten solos al abrir la ventana de marcado
const INTERVALO_REFRESCO_MS = 60_000;

export function useAsistenciasHoy() {
  const [eventos, setEventos] = useState<AsistenciaHoyResponse[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  //idReserva del evento que se está marcando, para deshabilitar solo ese botón
  const [marcando, setMarcando] = useState<number | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [errorMarcado, setErrorMarcado] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getAsistenciasDeHoy()
      .then((response) => {
        if (active) {
          setEventos(response.data ?? []);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : "Error desconocido al obtener los eventos de hoy.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const timer = window.setTimeout(() => setRefreshKey((current) => current + 1), INTERVALO_REFRESCO_MS);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [refreshKey]);

  const recargar = () => {
    setLoading(true);
    setRefreshKey((current) => current + 1);
  };

  const marcar = async (idReserva: number, tipo: "entrada" | "salida") => {
    setMarcando(idReserva);
    setMensaje(null);
    setErrorMarcado(null);
    try {
      const response = tipo === "entrada" ? await registrarEntrada(idReserva) : await registrarSalida(idReserva);
      setMensaje(response.message ?? (tipo === "entrada" ? "Entrada registrada." : "Salida registrada."));
    } catch (cause) {
      setErrorMarcado(cause instanceof Error ? cause.message : "No se pudo registrar la asistencia.");
    } finally {
      setMarcando(null);
      setRefreshKey((current) => current + 1);
    }
  };

  return {
    eventos,
    loading,
    error,
    recargar,
    marcarEntrada: (idReserva: number) => marcar(idReserva, "entrada"),
    marcarSalida: (idReserva: number) => marcar(idReserva, "salida"),
    marcando,
    mensaje,
    limpiarMensaje: () => setMensaje(null),
    errorMarcado,
  };
}
