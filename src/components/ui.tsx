import { db } from "@/lib/db";
import { path, type Cat } from "@/lib/util";
export const Heading = ({ children }: { children: React.ReactNode }) => <h2 className="border-l-4 border-fuchsia-600 pl-3 text-lg font-bold">{children}</h2>;
export { Poster } from "./Poster";
export async function Filtros({ cats, v = {}, full }: { cats: Cat[]; v?: Record<string, string>; full?: boolean }) {
  const all = await db.title.findMany({ select: { anio: true, pais: true, idioma: true, generos: true } });
  const uniq = (a: unknown[]) => [...new Set(a.filter(Boolean).map(String))].sort();
  const Sel = (name: string, label: string, opts: string[][]) => (
    <select name={name} aria-label={label} defaultValue={v[name] ?? ""} className="field">
      <option value="">{label}</option>{opts.map(([val, txt = val]) => <option key={val} value={val}>{txt}</option>)}
    </select>
  );
  return (
    <form action="/catalogo" className="panel flex flex-wrap items-center gap-3">
      <b className="mr-3">Filtros Rápidos</b>
      {full && <input name="q" defaultValue={v.q} placeholder="Nombre, ej: amor turka" className="field" />}
      {Sel("cat", "Tipo", cats.map((c) => [String(c.id), path(cats, c.id).join(" › ")]).sort((a, b) => a[1].localeCompare(b[1])))}
      {Sel("pais", "País", uniq(all.map((t) => t.pais)).map((x) => [x]))}
      {Sel("genero", "Género", uniq(all.flatMap((t) => t.generos)).map((x) => [x]))}
      {Sel("idioma", "Idioma", uniq(all.map((t) => t.idioma)).map((x) => [x]))}
      {full && Sel("anio", "Año", uniq(all.map((t) => t.anio)).reverse().map((x) => [x]))}
      {full && Sel("estado", "Estado", [["EN_TRANSMISION", "En transmisión"], ["FINALIZADO", "Finalizado"]])}
      <button className="btn ml-auto">Buscar</button>
    </form>
  );
}
