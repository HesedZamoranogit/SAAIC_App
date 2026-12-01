import asistenciaIcon from '../../assets/icons/asistencia.svg';
import catalogoIcon from '../../assets/icons/catalogo.svg';
import consultaReservasIcon from '../../assets/icons/consultaReservas.svg';
import dashboardIcon from '../../assets/icons/dashboard.svg';
import reportesIcon from '../../assets/icons/reportes.svg';
import reservasIcon from '../../assets/icons/Reservas.svg';
import userIcon from '../../assets/icons/user.svg';
import type { Rol } from '../../types/usuario';

export type NavItem = {
  label: string;
  to: string;
  //URL del .svg importado de assets/icons
  icon: string;
  //Si se define, solo esos roles ven la opcion
  roles?: Rol[];
};

export type NavGroup = {
  roles?: Rol[];
  title: string;
  items: NavItem[];
};

//Estructura del menu lateral (Figma: Sidebar)
export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Principal',
    items: [{ label: 'Dashboard', to: '/Home', icon: dashboardIcon }],
  },
  {
    title: 'Operacion',
    items: [
      { label: 'Consultar Espacios', to: '/consultar-espacios', icon: consultaReservasIcon },
      { label: 'Reservas', to: '/reservas', icon: reservasIcon },
      { label: 'Reportes', to: '/reportes', icon: reportesIcon, roles: ['Administrador'] },
      { label: 'Asistencia', to: '/asistencia', icon: asistenciaIcon },
    ],
  },
  {
    roles: ['Administrador'],
    title: 'Administración',
    items: [
      { label: 'Usuarios', to: '/usuarios', icon: userIcon }, //Todo el crud de usuarios
      { label: 'Catalogos', to: '/catalogos', icon: catalogoIcon }, //aqui ira la agregacion de tipo de espacio, campus
    ],
  },
];
