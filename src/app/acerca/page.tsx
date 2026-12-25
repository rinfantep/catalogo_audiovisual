import { negocio } from "@/lib/negocio";
export default function Page() {
  return (
    <section className="panel space-y-3">
      <h1 className="text-2xl font-bold">{negocio.nombre}</h1>
      <p>Copia de películas, series, novelas, shows, música y videos musicales.</p>
      <p>📍 {negocio.direccion}</p>
    </section>
  );
}
