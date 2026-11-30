//Validaciones de los formularios de Catalogos (campus y tipos de espacio)

// ---------- Campus ----------

export type CampusFormValues = {
  nombre: string;
  codigo: string;
  direccion: string;
};

export type CampusFieldErrors = Partial<Record<keyof CampusFormValues, string>>;

//Limites de la API (CampusConfiguration)
export const NOMBRE_CAMPUS_MAX = 100;
export const CODIGO_CAMPUS_MAX = 25;
export const DIRECCION_CAMPUS_MAX = 250;

//Mismas reglas que la API (CatalogoService): solo el nombre es obligatorio
export const validateCampus = (values: CampusFormValues): CampusFieldErrors => {
  const errors: CampusFieldErrors = {};
  const nombre = values.nombre.trim();

  if (!nombre) errors.nombre = 'Ingresa el nombre del campus.';
  else if (nombre.length > NOMBRE_CAMPUS_MAX) errors.nombre = `El nombre no puede superar ${NOMBRE_CAMPUS_MAX} caracteres.`;

  if (values.codigo.trim().length > CODIGO_CAMPUS_MAX) {
    errors.codigo = `El código no puede superar ${CODIGO_CAMPUS_MAX} caracteres.`;
  }
  if (values.direccion.trim().length > DIRECCION_CAMPUS_MAX) {
    errors.direccion = `La dirección no puede superar ${DIRECCION_CAMPUS_MAX} caracteres.`;
  }

  return errors;
};

// ---------- Tipo de espacio ----------

export type TipoEspacioFormValues = {
  nombre: string;
  descripcion: string;
};

export type TipoEspacioFieldErrors = Partial<Record<keyof TipoEspacioFormValues, string>>;

//Limites de la API (TipoEspacioConfiguration)
export const NOMBRE_TIPO_ESPACIO_MAX = 60;
export const DESCRIPCION_TIPO_ESPACIO_MAX = 200;

//Mismas reglas que la API (CatalogoService): solo el nombre es obligatorio
export const validateTipoEspacio = (values: TipoEspacioFormValues): TipoEspacioFieldErrors => {
  const errors: TipoEspacioFieldErrors = {};
  const nombre = values.nombre.trim();

  if (!nombre) errors.nombre = 'Ingresa el nombre del tipo de espacio.';
  else if (nombre.length > NOMBRE_TIPO_ESPACIO_MAX) {
    errors.nombre = `El nombre no puede superar ${NOMBRE_TIPO_ESPACIO_MAX} caracteres.`;
  }

  if (values.descripcion.trim().length > DESCRIPCION_TIPO_ESPACIO_MAX) {
    errors.descripcion = `La descripción no puede superar ${DESCRIPCION_TIPO_ESPACIO_MAX} caracteres.`;
  }

  return errors;
};
