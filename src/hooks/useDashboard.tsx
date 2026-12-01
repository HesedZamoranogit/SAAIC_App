import { useEffect, useState } from "react";
import type { ReservaInstanciaDiaria } from "../models/reserve.type";
import { getCalendario } from "../Services/Reserve/reserve";
import { sumarDias } from "../utils/fecha";

type Resultado = {
    //Lunes de la semana a la que pertenece la respuesta
    semana: string;
    reservas: ReservaInstanciaDiaria[];
    error: string | null;
};

//Reservas confirmadas de la semana que empieza en `lunes` (yyyy-MM-dd), de lunes a domingo.
//La API regresa las de todos los usuarios; con idUsuario solo quedan las de esa persona (vista del profesor)
export function useDashboard(lunes: string, idUsuario?: string) {
    const [resultado, setResultado] = useState<Resultado | null>(null);

    useEffect(() => {
        //Si cambia la semana (o se sale de la pagina) antes de que llegue la respuesta, se descarta
        let active = true;

        getCalendario(lunes, sumarDias(lunes, 6))
            .then((response) => {
                if (active) setResultado({ semana: lunes, reservas: response.data ?? [], error: null });
            })
            .catch((error) => {
                if (active) setResultado({ semana: lunes, reservas: [], error: (error as Error).message });
            });

        return () => {
            active = false;
        };
    }, [lunes]);

    //La respuesta solo vale si es de la semana actual; si no, sigue cargando
    const vigente = resultado?.semana === lunes ? resultado : null;
    const reservas = vigente?.reservas ?? [];

    return {
        reservas: idUsuario ? reservas.filter((r) => r.idUsuario === idUsuario) : reservas,
        loading: !vigente,
        error: vigente?.error ?? null
    };
}
