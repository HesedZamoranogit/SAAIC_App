//Respuesta de la API (CampusDto) - GET /Catalogos/campuses
export type CampusResponse = {
  id: number;
  nombre: string;
  codigo: string | null;
  direccion: string | null;
  active: boolean;
};

//Respuesta de la API (TipoEspacioDto) - GET /Catalogos/tipos-espacio
export type TipoEspacioResponse = {
  id: number;
  nombre: string;
  descripcion: string | null;
  active: boolean;
};

//POST /Catalogos/campuses (CrearCampusRequestDto). Codigo y direccion son opcionales
export type CampusRequest = {
  nombre: string;
  codigo: string | null;
  direccion: string | null;
};

//PUT /Catalogos/campuses/{id}: los mismos campos que al crear mas "active" (si se omite, la API lo deja en true)
export type ActualizarCampusRequest = CampusRequest & {
  active: boolean;
};

//POST /Catalogos/tipos-espacio (CrearTipoEspacioRequestDto). La descripcion es opcional
export type TipoEspacioRequest = {
  nombre: string;
  descripcion: string | null;
};

//PUT /Catalogos/tipos-espacio/{id}: los mismos campos que al crear mas "active"
export type ActualizarTipoEspacioRequest = TipoEspacioRequest & {
  active: boolean;
};
