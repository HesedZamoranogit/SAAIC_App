import { createContext, useContext, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

//Lugar a la derecha de las pestañas donde la pestaña activa pone sus botones (ver TabsActions)
const TabsActionsContext = createContext<HTMLDivElement | null>(null);

export type TabItem = {
  id: string;
  label: string;
};

type TabsProps = {
  //Nombre del grupo de pestañas para el lector de pantalla
  label: string;
  tabs: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  //Contenido de la pestaña activa
  children: ReactNode;
};

//Control segmentado (patron ARIA de tabs): con Tab se entra a la pestaña activa y con las flechas se cambia
const Tabs = ({ label, tabs, activeId, onChange, children }: TabsProps) => {
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  //Se guarda en estado (no en ref) para que TabsActions se vuelva a pintar cuando el lugar ya existe
  const [actionsSlot, setActionsSlot] = useState<HTMLDivElement | null>(null);
  const panelId = `${baseId}-panel`;
  const tabId = (id: string) => `${baseId}-tab-${id}`;

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const actual = tabs.findIndex((tab) => tab.id === activeId);
    //Indice de la pestaña a la que lleva cada tecla; cualquier otra tecla no hace nada
    const destinos: Record<string, number | undefined> = {
      ArrowRight: (actual + 1) % tabs.length,
      ArrowLeft: (actual - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const siguiente = destinos[e.key];
    if (siguiente === undefined) return;

    e.preventDefault();
    onChange(tabs[siguiente].id);
    tabRefs.current[siguiente]?.focus();
  };

  return (
    <div className="tabs">
      {/* Pestañas a la izquierda y botones de la pestaña activa a la derecha, en la misma fila */}
      <div className="tabs__header">
        <div role="tablist" aria-label={label} className="tabs__list" onKeyDown={handleKeyDown}>
          {tabs.map((tab, index) => {
            const selected = tab.id === activeId;

            return (
              <button
                key={tab.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                id={tabId(tab.id)}
                type="button"
                role="tab"
                className={`tabs__tab${selected ? ' tabs__tab--active' : ''}`}
                aria-selected={selected}
                aria-controls={selected ? panelId : undefined}
                tabIndex={selected ? 0 : -1}
                onClick={() => onChange(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div ref={setActionsSlot} className="tabs__actions" />
      </div>

      <TabsActionsContext.Provider value={actionsSlot}>
        <div id={panelId} role="tabpanel" aria-labelledby={tabId(activeId)} className="tabs__panel">
          {children}
        </div>
      </TabsActionsContext.Provider>
    </div>
  );
};

//Dentro de una pestaña: lo que va aqui se muestra en la misma fila que las pestañas, a la derecha (ej. "+ Nuevo").
//Sigue siendo parte de la pestaña (sus clics y su estado), solo se pinta arriba
export const TabsActions = ({ children }: { children: ReactNode }) => {
  const slot = useContext(TabsActionsContext);
  return slot ? createPortal(children, slot) : null;
};

export default Tabs;
