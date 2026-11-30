import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import CampusTab from '../components/catalogos/CampusTab';
import TiposEspacioTab from '../components/catalogos/TiposEspacioTab';
import PageHeader from '../components/layout/PageHeader';
import Tabs from '../components/ui/Tabs';

//Pestañas de Catalogos: para agregar otro catalogo basta con otra entrada aqui
const TABS: { id: string; label: string; contenido: ReactNode }[] = [
    { id: 'campus', label: 'Campus', contenido: <CampusTab /> },
    { id: 'tipos-espacio', label: 'Tipos de espacio', contenido: <TiposEspacioTab /> },
];

const Catalogo = () => {
    //La pestaña va en la URL (?tab=...) para que al recargar o compartir el enlace se quede en la misma
    const [searchParams, setSearchParams] = useSearchParams();
    const tabActiva = TABS.find((tab) => tab.id === searchParams.get('tab')) ?? TABS[0];

    return (
        <>
            <PageHeader
                title="Catálogos"
                subtitle="Administra los campus y tipos de espacio que se usan al registrar espacios"
            />

            <Tabs
                label="Catálogos"
                tabs={TABS}
                activeId={tabActiva.id}
                onChange={(id) => setSearchParams({ tab: id }, { replace: true })}
            >
                {tabActiva.contenido}
            </Tabs>
        </>
    );
};

export default Catalogo;
