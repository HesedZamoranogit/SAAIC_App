import { useEffect, useState } from "react";

//Cada cuanto se actualiza la hora (1 minuto)
const INTERVALO_MS = 60_000;

//Fecha y hora actuales que se refrescan solas, para que "En curso" y el dia de hoy no se queden viejos
//si la pagina se deja abierta
export function useHoraActual() {
    //Inicializacion lazy: new Date() solo se ejecuta en el primer render, no en cada uno
    const [ahora, setAhora] = useState(() => new Date());

    useEffect(() => {
        const intervalo = setInterval(() => setAhora(new Date()), INTERVALO_MS);

        //Cleanup: al salir de la pagina se detiene el intervalo (si no, seguiria corriendo para siempre)
        return () => clearInterval(intervalo);
    }, []);

    return ahora;
}
