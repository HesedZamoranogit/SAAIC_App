//Acepta "07:30:00" (TimeOnly) o "2026-11-30T07:42:10" (DateTime) y devuelve "07:30"
export const formatHora = (valor: string | null) => {
  if (!valor) return "—";
  const hora = valor.includes("T") ? valor.split("T")[1] : valor;
  return hora.slice(0, 5);
};

//Fecha de hoy en formato yyyy-MM-dd segun el equipo (solo para limitar los filtros del historial)
export const hoyIso = () => {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return `${ahora.getFullYear()}-${mes}-${dia}`;
};

//Valores de EstadoAsistencia en la API
const TONO_ESTADO: Record<number, "info" | "success" | "warning" | "danger"> = {
  1: "warning", //Pendiente
  2: "success", //Presente
  3: "warning", //Retardo
  4: "danger", //Inasistencia
  5: "info", //Justificada
};

export const tonoEstadoAsistencia = (estado: number) => TONO_ESTADO[estado] ?? "info";

//Opciones del filtro de estado (mismos valores que EstadoAsistencia en la API)
export const OPCIONES_ESTADO_ASISTENCIA = [
  { value: 1, label: "Pendiente" },
  { value: 2, label: "Presente" },
  { value: 3, label: "Retardo" },
  { value: 4, label: "Inasistencia" },
  { value: 5, label: "Justificada" },
];

export const ESTADO_JUSTIFICADA = 5;

const PREFIJO_JUSTIFICACION = "Justificada por ";

//La API agrega "Justificada por Responsable|Administrador: motivo" al final de las observaciones;
//aquí se separa quién la justificó y el motivo
export const motivoJustificacion = (observaciones: string | null) => {
  if (!observaciones) return null;
  const inicio = observaciones.lastIndexOf(PREFIJO_JUSTIFICACION);
  if (inicio < 0) return null;

  const justificacion = observaciones.slice(inicio + PREFIJO_JUSTIFICACION.length);
  const separador = justificacion.indexOf(":");
  if (separador < 0) return { autor: null, motivo: justificacion.trim() };

  return {
    autor: justificacion.slice(0, separador).trim(),
    motivo: justificacion.slice(separador + 1).trim(),
  };
};
