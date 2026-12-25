import Link from "next/link";
import { db } from "@/lib/db";
import { path } from "@/lib/util";
import { Heading } from "@/components/ui";
export default async function Page() {
  const cats = await db.category.findMany({ orderBy: { id: "asc" } });
  return <><Heading>Categorías</Heading><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
    {cats.filter((c) => !c.parentId).map((c) => <section key={c.id} className="panel space-y-3">
      <Link href={`/catalogo?cat=${c.id}`} className="block text-lg font-bold">{c.nombre}</Link>
      {c.imagen && <img src={c.imagen} alt="" className="h-32 w-full rounded-xl object-cover" />}
      <div className="flex flex-wrap gap-2">{cats.filter((s) => s.id !== c.id && path(cats, s.id)[0] === c.nombre).map((s) => <Link key={s.id} href={`/catalogo?cat=${s.id}`} className="field">{s.nombre}</Link>)}</div>
    </section>)}
  </div></>;
}
