import { useEffect, useState } from "react";
import { TODOS_LOS_REGISTROS } from "../models/Api.types";
import type { UsuarioResponse } from "../models/Auth.types";
import { getUsuarios } from "../Services/Auth/usuarios";

//Carga al montar todos los usuarios activos para llenar el Select de responsable del evento
export function useUsuarios() {
    const [usuarios, setUsuarios] = useState<UsuarioResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        //Evita actualizar el estado si el usuario sale de la pantalla antes de la respuesta
        let active = true;

        getUsuarios(TODOS_LOS_REGISTROS)
            .then((response) => {
                if (active) setUsuarios(response.data?.items ?? []);
            })
            .catch((error) => {
                if (active) setError((error as Error).message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    return {
        usuarios,
        loading,
        error
    };
}
