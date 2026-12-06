import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader";
import Button from "../components/ui/Button";
import SuccessNotice from "../components/ui/SuccessNotice";
import Tabs from "../components/ui/Tabs";
import AsistenciaHoy from "../components/asistencia/AsistenciaHoy";
import ConfiguracionAsistenciaModal from "../components/asistencia/ConfiguracionAsistenciaModal";
import HistorialAsistencias from "../components/asistencia/HistorialAsistencias";
import { useAuth } from "../hooks/useAuth";

const TABS_USUARIO = [
  { id: "hoy", label: "Hoy" },
  { id: "propias", label: "Mis asistencias" },
];
const TABS_ADMIN = [...TABS_USUARIO, { id: "todas", label: "Todas las asistencias" }];

const Asistencia = () => {
  const { user } = useAuth();
  const esAdministrador = user?.rol === "Administrador";
  const tabs = esAdministrador ? TABS_ADMIN : TABS_USUARIO;
  const [searchParams, setSearchParams] = useSearchParams();
  const tabSolicitada = searchParams.get("tab");
  const vistaActiva = tabs.some((tab) => tab.id === tabSolicitada) ? tabSolicitada! : "hoy";
  const [configAbierta, setConfigAbierta] = useState(false);
  const [mensajeConfig, setMensajeConfig] = useState<string | null>(null);
  //Al guardar la configuración se vuelve a montar la pestaña para que "Hoy" refleje la nueva anticipación
  const [versionConfig, setVersionConfig] = useState(0);

  const cambiarVista = (id: string) => setSearchParams({ tab: id }, { replace: true });

  const abrirConfiguracion = () => {
    setMensajeConfig(null);
    setConfigAbierta(true);
  };

  const handleConfigGuardada = (mensaje: string) => {
    setConfigAbierta(false);
    setMensajeConfig(mensaje);
    setVersionConfig((actual) => actual + 1);
  };

  return (
    <>
      <PageHeader
        title="Asistencia"
        subtitle="Marca tu entrada y salida, y consulta tu historial"
        actions={
          esAdministrador && (
            <Button variant="outline" onClick={abrirConfiguracion}>
              Configuración
            </Button>
          )
        }
      />

      {mensajeConfig && <SuccessNotice message={mensajeConfig} onDismiss={() => setMensajeConfig(null)} />}

      <Tabs label="Asistencia" tabs={tabs} activeId={vistaActiva} onChange={cambiarVista}>
        {vistaActiva === "hoy" ? (
          <AsistenciaHoy key={versionConfig} />
        ) : (
          //key: cada pestaña del historial arranca con sus propios filtros
          <HistorialAsistencias
            key={vistaActiva}
            idUsuario={vistaActiva === "propias" ? user?.id : undefined}
            mostrarUsuario={vistaActiva === "todas"}
          />
        )}
      </Tabs>

      {configAbierta && (
        <ConfiguracionAsistenciaModal onClose={() => setConfigAbierta(false)} onSaved={handleConfigGuardada} />
      )}
    </>
  );
};

export default Asistencia;
