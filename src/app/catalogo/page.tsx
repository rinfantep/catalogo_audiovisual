import { Filtros, Heading, Poster } from "@/components/ui";
import { db } from "@/lib/db";
import { branch, norm } from "@/lib/util";
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const v = await searchParams;
  const cats = await db.category.findMany();
  const n = Math.max(1, Math.floor(Number(v.p)) || 1);
  const found = await db.title.findMany({
    where: {
      AND: norm(v.q ?? "").split(/\s+/).filter(Boolean).map((w) => ({ busqueda: { contains: w } })),
      categoryId: v.cat ? { in: branch(cats, Number(v.cat)) } : undefined,
      pais: v.pais || undefined, idioma: v.idioma || undefined,
      generos: v.genero ? { has: v.genero } : undefined,
      anio: Number(v.anio) || undefined,
      estado: v.estado === "EN_TRANSMISION" || v.estado === "FINALIZADO" ? v.estado : undefined,
    },
    orderBy: { id: "desc" }, skip: (n - 1) * 60, take: 61, include: { category: { include: { parent: true } } },
  });
  const items = found.slice(0, 60);
  const link = (p: number) => `/catalogo?${new URLSearchParams({ ...v, p: String(p) })}`;
  return (<>
    <Filtros key={JSON.stringify(v)} cats={cats} v={v} full />
    <Heading>Catálogo</Heading>
    {items.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">{items.map((t) => <Poster key={t.id} t={t} />)}</div> : <p>No hay resultados. Quita algún filtro o prueba otro nombre.</p>}
    <nav className="flex justify-center gap-3">{n > 1 && <a className="field" href={link(n - 1)}>Anterior</a>}{found.length > 60 && <a className="btn" href={link(n + 1)}>Siguiente</a>}</nav>
  </>);
}
