import { cache } from "react";
import { db } from "./db";
export const getNegocio = cache(async () => (await db.negocio.findUnique({ where: { id: 1 } })) ?? {
  id: 1, nombre: "COPIMAX", direccion: "", telefono: "", horario: "", extra: "",
  descripcion: "Copia de películas, series, novelas, shows, música y videos musicales.",
});
