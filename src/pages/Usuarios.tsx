import { useEffect, useRef, useState } from 'react';
import Button from '../components/ui/Button';
import PageHeader from '../components/layout/PageHeader';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Table, { type Column } from '../components/ui/Table';
import RegistrarUsuarioModal from '../components/users/RegistrarUsuarioModal';
import { useUsuarios } from '../hooks/useUsuarios';
import type { UsuarioResponse } from '../models/Usuario.types';

const Usuarios = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [rol, setRol] = useState('');
  const {
    usuarios,
    totalRecords,
    pageNumber,
    totalPages,
    hasPreviousPage,
    hasNextPage,
    cambiarPagina,
    buscar,
    recargar,
    loading,
    error,
  } = useUsuarios();

  const openModal = () => {
    setSuccessMessage(null);
    setModalOpen(true);
  };

  const initialSearch = useRef(true);

  useEffect(() => {
    if (initialSearch.current) {
      if (!busqueda && !rol) return;
      initialSearch.current = false;
    }

    const timeout = window.setTimeout(() => buscar({ busqueda, rol }), 300);
    return () => window.clearTimeout(timeout);
  }, [busqueda, rol, buscar]);

  return (
    <>
      <PageHeader
        title="Usuarios"
        subtitle="Consulta y administra los usuarios registrados en el sistema."
        actions={<Button onClick={openModal}>Registrar usuario</Button>}
      />

      {successMessage && (
        <div className="user-notice user-notice--success" role="status">
          <span className="user-notice__icon" aria-hidden="true">✓</span>
          <div>
            <p className="user-notice__title">Usuario registrado</p>
            <p className="user-notice__message">{successMessage}</p>
          </div>
          <button
            type="button"
            className="user-notice__dismiss"
            aria-label="Cerrar mensaje"
            onClick={() => setSuccessMessage(null)}
          >
            ×
          </button>
        </div>
      )}

      <div className="catalog-filters" role="search" aria-label="Filtrar usuarios">
        <Select
          label="Rol"
          value={rol}
          onChange={(event) => setRol(event.currentTarget.value)}
          options={[
            { value: 'Profesor', label: 'Profesor' },
            { value: 'Administrador', label: 'Administrador' },
          ]}
          placeholder="Todos"
        />
        <Input
          className="catalog-filters__search"
          label="Buscar"
          name="busqueda"
          type="search"
          inputMode="search"
          autoComplete="off"
          placeholder="Nombre, correo o ID institucional"
          value={busqueda}
          onChange={(event) => setBusqueda(event.currentTarget.value)}
        />
      </div>

      <p aria-live="polite">
        {loading
          ? 'Actualizando lista de usuarios...'
          : `${totalRecords} ${totalRecords === 1 ? 'usuario' : 'usuarios'}`}
      </p>

      {loading ? (
        <p role="status">Cargando usuarios...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : usuarios.length === 0 ? (
        <p>No se encontraron usuarios con esos filtros.</p>
      ) : (
        <>
          <Table
            columns={columns}
            rows={usuarios}
            getRowKey={(usuario) => usuario.id}
            caption="Usuarios registrados"
          />

          {totalPages > 1 && (
            <nav className="pagination" aria-label="Paginación de usuarios">
              <Button
                variant="outline"
                disabled={!hasPreviousPage || loading}
                onClick={() => cambiarPagina(pageNumber - 1)}
              >
                Anterior
              </Button>
              <span className="pagination__label" aria-live="polite">
                Página {pageNumber} de {totalPages}
              </span>
              <Button
                variant="outline"
                disabled={!hasNextPage || loading}
                onClick={() => cambiarPagina(pageNumber + 1)}
              >
                Siguiente
              </Button>
            </nav>
          )}
        </>
      )}

      {modalOpen && (
        <RegistrarUsuarioModal
          onClose={() => setModalOpen(false)}
          onSuccess={() => {
            setModalOpen(false);
            setSuccessMessage('El usuario se registró correctamente.');
            recargar();
          }}
        />
      )}
    </>
  );
};

const columns: Column<UsuarioResponse>[] = [
  { key: 'nombreCompleto', header: 'Nombre' },
  { key: 'idInstitucional', header: 'ID institucional' },
  { key: 'email', header: 'Correo electrónico' },
  { key: 'departamento', header: 'Departamento' },
  {
    key: 'roles',
    header: 'Rol',
    render: (usuario) => usuario.roles.join(', ') || '-',
  },
  {
    key: 'active',
    header: 'Estado',
    render: (usuario) => (usuario.active ? 'Activo' : 'Inactivo'),
  },
];

export default Usuarios;
