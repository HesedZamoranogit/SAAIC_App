import { Link } from 'react-router-dom';
import plusIcon from '../assets/icons/plus.svg';
import AgendaItem from '../components/dashboard/AgendaItem';
import CalendarioSemanal from '../components/dashboard/CalendarioSemanal';
import ProximasReservas from '../components/dashboard/ProximasReservas';
import StatCard from '../components/dashboard/StatCard';
import PageHeader from '../components/layout/PageHeader';
import { ButtonLink } from '../components/ui/Button';
import Card from '../components/ui/Card';
import Icon from '../components/ui/Icon';
import { useAuth } from '../hooks/useAuth';
import { useDashboard } from '../hooks/useDashboard';
import { useHoraActual } from '../hooks/useHoraActual';
import { TIPO_RESERVA } from '../models/reserve.type';
import { agruparPorDia, estadoSegunHora } from '../utils/dashboard';
import { fechaLocal, formatFechaLarga, formatHora, formatRangoFechas, horaLocal, inicioDeSemana } from '../utils/fecha';

//Cuantas reservas muestra la tarjeta de proximas del administrador
const MAX_PROXIMAS = 3;

const Home = () => {
    const { user } = useAuth();
    const esAdmin = user?.rol === 'Administrador';

    const ahora = useHoraActual();
    const fechaHoy = fechaLocal(ahora);
    const horaAhora = horaLocal(ahora);
    const lunes = inicioDeSemana(fechaHoy);

    //El administrador ve las reservas de todos; el profesor solo las suyas
    const { reservas, loading, error } = useDashboard(lunes, esAdmin ? undefined : user?.id);
    const listo = !loading && !error;

    //Todo lo siguiente se calcula a partir de `reservas` en cada render: no se guarda en otro useState
    const reservasHoy = reservas.filter((r) => r.fecha === fechaHoy);
    const enCurso = reservasHoy.filter((r) => estadoSegunHora(r, fechaHoy, horaAhora) === 'En curso').length;
    const recurrentes = reservas.filter((r) => r.tipoReserva === TIPO_RESERVA.RecurrenteSemestral).length;
    //La API las regresa ordenadas por fecha y hora, asi que las primeras que no han empezado son las proximas
    const proximas = reservas
        .filter((r) => estadoSegunHora(r, fechaHoy, horaAhora) === 'Confirmada')
        .slice(0, MAX_PROXIMAS);
    const dias = agruparPorDia(lunes, reservas);

    const renderCalendario = () => {
        if (error) {
            return (
                <p className="slot-message slot-message--error" role="alert">
                    {error}
                </p>
            );
        }
        if (loading) {
            return (
                <p className="slot-message" role="status">
                    Cargando reservas...
                </p>
            );
        }
        return <CalendarioSemanal dias={dias} fechaHoy={fechaHoy} />;
    };

    const renderAgenda = () => {
        if (!listo) return <p className="slot-message">—</p>;
        if (reservasHoy.length === 0) return <p className="slot-message">No hay reservas hoy.</p>;

        return (
            <ul className="agenda-list" role="list">
                {reservasHoy.map((r) => (
                    <AgendaItem
                        key={r.id}
                        hora={formatHora(r.horaInicio)}
                        titulo={r.descripcion}
                        detalle={`${r.nombreEspacio} · ${r.responsableEvento} · ${r.maximoAsistentes} personas`}
                        estado={estadoSegunHora(r, fechaHoy, horaAhora)}
                    />
                ))}
            </ul>
        );
    };

    return (
        <>
            <PageHeader
                title="Dashboard"
                subtitle={formatFechaLarga(fechaHoy)}
                actions={
                    <ButtonLink to="/reservas/nueva">
                        <Icon src={plusIcon} />
                        Nueva reserva
                    </ButtonLink>
                }
            />

            <section className="stats-grid" aria-label="Resumen de reservas">
                <StatCard
                    label={esAdmin ? 'Reservas actuales' : 'Tus reservas de hoy'}
                    value={listo ? reservasHoy.length : '—'}
                    detail={listo ? `${enCurso} en curso` : undefined}
                />
                <StatCard
                    label={esAdmin ? 'Esta semana' : 'Tu semana'}
                    value={listo ? reservas.length : '—'}
                    detail={listo ? `${recurrentes} recurrentes` : undefined}
                />
                {esAdmin && <ProximasReservas reservas={proximas} fechaHoy={fechaHoy} listo={listo} />}
            </section>

            <div className={`dashboard__content${esAdmin ? ' dashboard__content--with-aside' : ''}`}>
                <Card
                    title={`Semana del ${formatRangoFechas(dias[0].fecha, dias[dias.length - 1].fecha)}`}
                    subtitle={esAdmin ? 'Ocupación por espacio' : 'Tus reservas de la semana'}
                    className="dashboard__calendar"
                >
                    {renderCalendario()}
                </Card>

                {esAdmin && (
                    <Card title="Hoy">
                        {renderAgenda()}
                        <Link to="/reservas" className="card__link">
                            Ver todas las reservas →
                        </Link>
                    </Card>
                )}
            </div>
        </>
    );
}

export default Home;
