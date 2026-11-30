import type { PagedResult } from '../../models/Api.types';
import Button from './Button';

type PaginationProps = {
  //Para el lector de pantalla (ej. "Paginación de campus")
  label: string;
  //Pagina que devolvio la API: de ahi salen la pagina actual, el total y si hay anterior/siguiente
  pagina: PagedResult<unknown>;
  //Mientras se pide otra pagina los botones quedan deshabilitados
  disabled?: boolean;
  onPageChange: (pageNumber: number) => void;
};

//Anterior / "Página X de Y" / Siguiente, con el mismo diseño que Reservas. Con una sola pagina no se muestra
const Pagination = ({ label, pagina, disabled = false, onPageChange }: PaginationProps) => {
  const { pageNumber, totalPages, hasPreviousPage, hasNextPage } = pagina;

  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label={label}>
      <Button variant="outline" disabled={!hasPreviousPage || disabled} onClick={() => onPageChange(pageNumber - 1)}>
        Anterior
      </Button>

      <span className="pagination__label" aria-live="polite">
        Página {pageNumber} de {totalPages}
      </span>

      <Button variant="outline" disabled={!hasNextPage || disabled} onClick={() => onPageChange(pageNumber + 1)}>
        Siguiente
      </Button>
    </nav>
  );
};

export default Pagination;
