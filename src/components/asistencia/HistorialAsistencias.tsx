import { useEffect, useRef, useState } from "react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Table, { type Column } from "../ui/Table";
import { useAsistencias } from "../../hooks/useAsistencias";
import type { AsistenciaResponse, AsistenciasFiltros } from "../../models/asistencia.type";
import Select from "../ui/Select";
import SuccessNotice from "../ui/SuccessNotice";
import {
  ESTADO_JUSTIFICADA,
  OPCIONES_ESTADO_ASISTENCIA,
  formatHora,
  hoyIso,
  tonoEstadoAsistencia,
} from "./formatoAsistencia";
import JustificarAsistenciaModal from "./JustificarAsistenciaModal";
import VerMotivoJustificacionModal from "./VerMotivoJustificacionModal";

type HistorialAsistenciasProps = {
  //Si viene, solo se consultan las asistencias de ese usuario (admin en "Mis asistencias")
  idUsuario?: string;
  mostrarUsuario: boolean;
};

//El historial solo llega hasta hoy: los días futuros de una reserva se consultan en Reservas,
//aquí solo estorban porque todavía no se pueden marcar
const HistorialAsistencias = ({ idUsuario, mostrarUsuario }: HistorialAsistenciasProps) => {
  //Se fija al montar para que los filtros no cambien solos si la página queda abierta pasada la medianoche
  const [hoy] = useState(hoyIso);
  const {
    asistencias,
    pageNumber,
    totalPages,
    hasPreviousPage,
    hasNextPage,
    aplicarFiltros,
    cambiarPagina,
    recargar,
    loading,
    error,
  } = useAsistencias({ idUsuario, fechaFin: hoy });
  const [porJustificar, setPorJustificar] = useState<AsistenciaResponse | null>(null);
  const [motivoVisible, setMotivoVisible] = useState<AsistenciaResponse | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [busquedaUsuario, setBusquedaUsuario] = useState("");
  const [estado, setEstado] = useState("");
  const errorFiltros =
    fechaInicio && fechaFin && fechaInicio > fechaFin
      ? "La fecha inicial no puede ser posterior a la fecha final."
      : null;

  //Los filtros se aplican solos al cambiar (con una pausa corta para no consultar en cada tecla).
  //ultimosFiltros evita repetir la consulta inicial que ya hizo useAsistencias
  const ultimosFiltros = useRef(JSON.stringify({ idUsuario, fechaFin: hoy }));
  useEffect(() => {
    if (errorFiltros) return;

    const filtros: AsistenciasFiltros = {
      idUsuario,
      fechaInicio: fechaInicio || undefined,
      fechaFin: fechaFin || hoy,
      busquedaUsuario: busquedaUsuario.trim() || undefined,
      estado: estado ? Number(estado) : undefined,
    };
    const clave = JSON.stringify(filtros);
    if (clave === ultimosFiltros.current) return;

    const timeout = window.setTimeout(() => {
      ultimosFiltros.current = clave;
      aplicarFiltros(filtros);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [fechaInicio, fechaFin, busquedaUsuario, estado, idUsuario, hoy, errorFiltros, aplicarFiltros]);

  const usuarioColumn: Column<AsistenciaResponse>[] = mostrarUsuario
    ? [{ key: "nombreUsuario", header: "Usuario" }]
    : [];
  const columns: Column<AsistenciaResponse>[] = [
    { key: "fechaEvento", header: "Fecha" },
    ...usuarioColumn,
    {
      key: "horaProgramadaInicio",
      header: "Horario",
      render: (asistencia) =>
        `${formatHora(asistencia.horaProgramadaInicio)} – ${formatHora(asistencia.horaProgramadaFin)}`,
    },
    {
      key: "horaEntrada",
      header: "Entrada",
      render: (asistencia) => formatHora(asistencia.horaEntrada),
    },
    {
      key: "horaSalida",
      header: "Salida",
      render: (asistencia) => formatHora(asistencia.horaSalida),
    },
    {
      key: "estadoDescripcion",
      header: "Estado",
      render: (asistencia) => (
        <span className={`chip chip--${tonoEstadoAsistencia(asistencia.estado)}`}>
          {asistencia.estadoDescripcion}
        </span>
      ),
    },
    {
      key: "minutosRetardo",
      header: "Retardo",
      //Botón "Justificar" si la API lo permite (retardo o falta de un evento que ya terminó),
      //o "Ver motivo" si ya está justificada. "—" solo cuando no hay minutos ni botón
      render: (asistencia) => {
        const justificada = asistencia.estado === ESTADO_JUSTIFICADA;
        const hayBoton = asistencia.puedeJustificarse || justificada;

        return (
          <div className="asistencia-retardo">
            {asistencia.minutosRetardo > 0 ? (
              <span>{asistencia.minutosRetardo} min</span>
            ) : (
              !hayBoton && <span>—</span>
            )}
            {asistencia.puedeJustificarse && (
              <Button
                variant="outline"
                className="asistencia-retardo__justificar"
                onClick={() => {
                  setMensaje(null);
                  setPorJustificar(asistencia);
                }}
              >
                Justificar
              </Button>
            )}
            {justificada && (
              <Button
                variant="outline"
                className="asistencia-retardo__justificar"
                onClick={() => setMotivoVisible(asistencia)}
              >
                Ver motivo
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const handleJustificada = (texto: string) => {
    setPorJustificar(null);
    setMensaje(texto);
    recargar();
  };

  //Al vaciar los campos, el efecto de arriba vuelve a consultar con los filtros base
  const handleLimpiar = () => {
    setFechaInicio("");
    setFechaFin("");
    setBusquedaUsuario("");
    setEstado("");
  };

  const hayFiltros = Boolean(fechaInicio || fechaFin || busquedaUsuario || estado);

  return (
    <>
      <div className="report-filters" role="search" aria-label="Filtrar asistencias">
        {mostrarUsuario && (
          <Input
            label="Usuario"
            name="busquedaUsuario"
            type="search"
            inputMode="search"
            autoComplete="off"
            placeholder="Nombre, correo o ID institucional"
            value={busquedaUsuario}
            onChange={(event) => setBusquedaUsuario(event.currentTarget.value)}
          />
        )}
        <Input
          label="Desde"
          name="fechaInicio"
          type="date"
          max={hoy}
          value={fechaInicio}
          onChange={(event) => setFechaInicio(event.currentTarget.value)}
        />
        <Input
          label="Hasta"
          name="fechaFin"
          type="date"
          max={hoy}
          value={fechaFin}
          onChange={(event) => setFechaFin(event.currentTarget.value)}
        />
        <Select
          label="Estado"
          name="estado"
          placeholder="Todos"
          options={OPCIONES_ESTADO_ASISTENCIA}
          value={estado}
          onChange={(event) => setEstado(event.currentTarget.value)}
        />
        {/* Igual que en Reportes: el label vacío deja el botón a la altura de los campos */}
        <div className="field report-filters__submit">
          <span className="field__label" aria-hidden="true">
            &nbsp;
          </span>
          <Button type="button" variant="outline" onClick={handleLimpiar} disabled={!hayFiltros}>
            Limpiar
          </Button>
        </div>
      </div>

      {errorFiltros && <p className="form-error" role="alert">{errorFiltros}</p>}
      {mensaje && <SuccessNotice message={mensaje} onDismiss={() => setMensaje(null)} />}

      {/* Al refiltrar se deja la tabla anterior visible en lugar de parpadear con "Cargando" */}
      {loading && asistencias.length === 0 ? (
        <p role="status">Cargando asistencias...</p>
      ) : error ? (
        <p className="form-error" role="alert">{error}</p>
      ) : asistencias.length === 0 ? (
        <p>No hay asistencias para los filtros seleccionados.</p>
      ) : (
        <>
          

          <Table
            columns={columns}
            rows={asistencias}
            getRowKey={(asistencia) => asistencia.id}
          />

          {totalPages > 1 && (
            <nav className="pagination" aria-label="Paginación de asistencias">
              <Button
                variant="outline"
                disabled={!hasPreviousPage || loading}
                onClick={() => cambiarPagina(pageNumber - 1)}
              >
                Anterior
              </Button>
              <span className="pagination__label" aria-live="polite">
                Página {pageNumber} de {totalPages}
              </span>
              <Button
                variant="outline"
                disabled={!hasNextPage || loading}
                onClick={() => cambiarPagina(pageNumber + 1)}
              >
                Siguiente
              </Button>
            </nav>
          )}
        </>
      )}

      {porJustificar && (
        <JustificarAsistenciaModal
          asistencia={porJustificar}
          onClose={() => setPorJustificar(null)}
          onJustificada={handleJustificada}
        />
      )}

      {motivoVisible && (
        <VerMotivoJustificacionModal asistencia={motivoVisible} onClose={() => setMotivoVisible(null)} />
      )}
    </>
  );
};

export default HistorialAsistencias;
