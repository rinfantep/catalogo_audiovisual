import Link from "next/link";
import Fila from "@/components/Fila";
import Hero from "@/components/Hero";
import { Filtros, Heading, Poster } from "@/components/ui";
import { db } from "@/lib/db";
import { branch, path } from "@/lib/util";
const colors = ["from-red-700", "from-fuchsia-800", "from-blue-700", "from-orange-600", "from-teal-600"];
export default async function Page() {
  const cats = await db.category.findMany({ orderBy: { id: "asc" } });
  const hero = await db.title.findMany({ where: { destacado: true }, take: 5, orderBy: { id: "desc" } });
  const rows = await Promise.all(cats.filter((c) => c.enInicio).reverse().map(async (c) => ({
    c, items: await db.title.findMany({ where: { categoryId: { in: branch(cats, c.id) } }, take: 18, include: { category: { include: { parent: true } } }, orderBy: { id: "desc" } }),
  })));
  return (<>
    <Hero slides={hero.map((t) => ({ id: t.id, nombre: t.nombre, sinopsis: t.sinopsis, img: t.banner ?? t.imagen, etiqueta: path(cats, t.categoryId).join(" ") }))} />
    <div className="flex justify-between"><Heading>Categorías Principales</Heading><Link href="/catalogo" className="text-xs text-violet-400">Ver todas →</Link></div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {cats.filter((c) => !c.parentId).map((c, i) => <Link key={c.id} href={`/catalogo?cat=${c.id}`} className={`relative flex h-32 items-end overflow-hidden rounded-xl border border-white/30 bg-gradient-to-tr ${colors[i % 5]} to-slate-900 p-4 font-bold`}>
        {c.imagen && <img src={c.imagen} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <span className="relative flex w-full justify-between drop-shadow-[0_1px_3px_black]">{c.nombre}<span>›</span></span>
      </Link>)}
    </div>
    <Filtros cats={cats} />
    {rows.map(({ c, items }) => <section key={c.id} className="space-y-3">
      <div className="flex justify-between"><Heading>{c.parentId ? path(cats, c.id).join(" ") : `${c.nombre} Populares`}</Heading><Link href={`/catalogo?cat=${c.id}`} className="text-xs text-violet-400">Ver más →</Link></div>
      <Fila>{items.map((t) => <Poster key={t.id} t={t} />)}</Fila>
    </section>)}
    <section className="panel flex flex-wrap items-center gap-5 bg-gradient-to-r from-cyan-900 via-[#0a0d40] to-violet-950 px-7">
      <span className="text-4xl">👑</span><div><b className="text-xl">Explora, descubre y disfruta</b><p className="text-sm">El mejor contenido audiovisual, siempre a tu alcance.</p></div>
      <Link href="/catalogo" className="btn ml-auto">Comenzar Ahora →</Link>
    </section>
  </>);
}
