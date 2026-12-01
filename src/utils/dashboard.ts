import type { Estado } from '../components/ui/StatusChip';
import type { ReservaInstanciaDiaria } from '../models/reserve.type';
import { sumarDias } from './fecha';

type Horario = Pick<ReservaInstanciaDiaria, 'fecha' | 'horaInicio' | 'horaFin'>;

//Estado de una reserva confirmada segun el momento actual (la API no la marca como finalizada cuando termina).
//Las fechas yyyy-MM-dd y horas HH:mm:ss se pueden comparar como texto porque siempre traen ceros a la izquierda
export const estadoSegunHora = (reserva: Horario, fechaHoy: string, horaAhora: string): Estado => {
  if (reserva.fecha < fechaHoy || (reserva.fecha === fechaHoy && reserva.horaFin <= horaAhora)) return 'Finalizada';
  if (reserva.fecha === fechaHoy && reserva.horaInicio <= horaAhora) return 'En curso';
  return 'Confirmada';
};

export type DiaCalendario = {
  //yyyy-MM-dd
  fecha: string;
  reservas: ReservaInstanciaDiaria[];
};

//Columnas del calendario semanal: lunes a viernes siempre; sabado y domingo solo si tienen reservas
export const agruparPorDia = (lunes: string, reservas: ReservaInstanciaDiaria[]): DiaCalendario[] =>
  Array.from({ length: 7 }, (_, indice) => sumarDias(lunes, indice))
    .map((fecha) => ({ fecha, reservas: reservas.filter((r) => r.fecha === fecha) }))
    .filter((dia, indice) => indice < 5 || dia.reservas.length > 0);
