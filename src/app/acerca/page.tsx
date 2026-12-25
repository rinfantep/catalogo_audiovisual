import { getNegocio } from "@/lib/info";
export default async function Page() {
  const n = await getNegocio();
  const wa = n.telefono.replace(/\D/g, "");
  return (
    <section className="panel max-w-2xl space-y-4">
      <h1 className="text-3xl font-extrabold">{n.nombre}</h1>
      <p className="whitespace-pre-line">{n.descripcion}</p>
      {n.direccion && <p>📍 {n.direccion}</p>}
      {n.horario && <p>🕒 {n.horario}</p>}
      {n.telefono && <p>📞 {n.telefono}</p>}
      {n.extra && <p className="whitespace-pre-line text-white/80">{n.extra}</p>}
      {wa && <a href={`https://wa.me/${wa}`} className="btn">Escribir por WhatsApp</a>}
    </section>
  );
}
