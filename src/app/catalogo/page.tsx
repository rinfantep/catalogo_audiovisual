import { Filtros, Heading, Poster } from "@/components/ui";
import { db } from "@/lib/db";
import { branch, norm } from "@/lib/util";
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const v = await searchParams;
  const cats = await db.category.findMany();
  const items = await db.title.findMany({
    where: {
      AND: norm(v.q ?? "").split(/\s+/).filter(Boolean).map((w) => ({ busqueda: { contains: w } })),
      categoryId: v.cat ? { in: branch(cats, Number(v.cat)) } : undefined,
      pais: v.pais || undefined, idioma: v.idioma || undefined,
      generos: v.genero ? { has: v.genero } : undefined,
      anio: Number(v.anio) || undefined,
      estado: v.estado === "EN_TRANSMISION" || v.estado === "FINALIZADO" ? v.estado : undefined,
    },
    orderBy: { id: "desc" }, take: 120,
  });
  return (<>
    <Filtros key={JSON.stringify(v)} cats={cats} v={v} full />
    <Heading>Catálogo ({items.length})</Heading>
    {items.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">{items.map((t) => <Poster key={t.id} t={t} />)}</div> : <p>No hay resultados. Quita algún filtro o prueba otro nombre.</p>}
  </>);
}
