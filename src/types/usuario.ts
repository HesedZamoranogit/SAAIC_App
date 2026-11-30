
 const Rol = { Administrador: 'Administrador', Profesor: 'Profesor' } as const;

export type Rol = (typeof Rol)[keyof typeof Rol];

//Nombre del rol de administrador tal como lo emite la API (RolesSistema.Administrador)
export const ROL_API_ADMINISTRADOR = 'Administrador';
