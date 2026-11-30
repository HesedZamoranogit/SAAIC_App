import type { Rol } from '../../types/usuario';

export type NavItem = {
  label: string;
  to: string;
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
    items: [{ label: 'Dashboard', to: '/Home' }],
  },
  {
    title: 'Operacion',
    items: [
      { label: 'Consultar Espacios', to: '/consultar-espacios' },
      { label: 'Reservas', to: '/reservas' },
      { label: 'Reportes', to: '/reportes', roles: ['Administrador'] },
      { label: 'Asistencia', to: '/asistencia' },
    ],
  },
  {
    roles: ['Administrador'],
    title: 'Administración',
    items: [
      { label: 'Usuarios', to: '/usuarios' }, //Todo el crud de usuarios
      { label: 'Catalogos', to: '/catalogos' }, //aqui ira la agregacion de tipo de espacio, campus
    ],
  },
];
