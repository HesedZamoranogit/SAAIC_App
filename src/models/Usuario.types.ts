export type UsuarioResponse = {
  id: string;
  email: string;
  nombreCompleto: string;
  idInstitucional: string;
  departamento: string;
  active: boolean;
  roles: string[];
};

export type UsuariosQuery = {
  rol?: string;
  busqueda?: string;
  PageNumber: number;
  PageSize: number;
};
