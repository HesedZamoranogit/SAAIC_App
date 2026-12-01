export type AsistenciaResponse = {
  id: number;
  idReserva: number;
  idUsuario: string;
  nombreUsuario: string;
  fechaEvento: string;
  horaProgramadaInicio: string;
  horaProgramadaFin: string;
  horaEntrada: string | null;
  horaSalida: string | null;
  estado: number;
  estadoDescripcion: string;
  minutosRetardo: number;
  minutosToleranciaAplicados: number;
  marcoEntrada: boolean;
  marcoSalida: boolean;
  observaciones: string | null;
  //Lo calcula la API: Retardo, Inasistencia o Pendiente de un evento que ya terminó
  puedeJustificarse: boolean;
};

export type JustificarAsistenciaRequest = {
  motivoJustificacion: string;
};

//Evento de hoy del usuario; la API decide con la hora del servidor si ya se puede marcar
export type AsistenciaHoyResponse = {
  id: number;
  idReserva: number;
  descripcion: string;
  nombreEspacio: string;
  nombreCampus: string;
  tipoReserva: number;
  tipoReservaDescripcion: string;
  fechaEvento: string;
  horaProgramadaInicio: string;
  horaProgramadaFin: string;
  horaEntrada: string | null;
  horaSalida: string | null;
  estado: number;
  estadoDescripcion: string;
  minutosRetardo: number;
  aperturaCheckIn: string;
  cierreCheckOut: string;
  puedeMarcarEntrada: boolean;
  motivoEntradaNoDisponible: string | null;
  puedeMarcarSalida: boolean;
  motivoSalidaNoDisponible: string | null;
};

//GET /Asistencias/configuracion (solo administradores)
export type ConfiguracionSistemaResponse = {
  id: number;
  minutosToleranciaRetardo: number;
  minutosAnticipacionCheckIn: number;
  envioAutomaticoReportesActivo: boolean;
  horaEnvioReporteEventos: string;
  horaEnvioReporteAsistencia: string;
  correosDestinatariosReportes: string;
};

export type ConfiguracionAsistenciaRequest = {
  minutosToleranciaRetardo: number;
  minutosAnticipacionCheckIn: number;
};

export type AsistenciasFiltros = {
  fechaInicio?: string;
  fechaFin?: string;
  idCampus?: number;
  idEspacio?: number;
  idUsuario?: string;
  estado?: number;
  //Nombre, correo o ID institucional (solo lo aplica la API para administradores)
  busquedaUsuario?: string;
};

export type AsistenciasQuery = AsistenciasFiltros & {
  PageNumber: number;
  PageSize: number;
};
