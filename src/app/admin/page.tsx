import { db } from "@/lib/db";
import { path } from "@/lib/util";
import { Heading } from "@/components/ui";
import { crearCategoria, crearTitulo, borrarTitulo } from "./actions";
export default async function Admin() {
  const cats = await db.category.findMany();
  const titles = await db.title.findMany({ orderBy: { id: "desc" }, take: 50 });
  const opts = cats.map((c) => <option key={c.id} value={c.id}>{path(cats, c.id).join(" › ")}</option>);
  const input = (name: string, ph: string, required = false) => <input name={name} placeholder={ph} aria-label={ph} required={required} className="field" />;
  const file = (name: string, label: string) => <label className="text-xs">{label} <input type="file" name={name} accept="image/jpeg,image/png,image/webp" /></label>;
  return (<>
    <Heading>Nueva categoría</Heading>
    <form action={crearCategoria} className="panel flex flex-wrap gap-3">
      {input("nombre", "Nombre", true)}
      <select name="parentId" className="field"><option value="">Categoría principal</option>{opts}</select>
      {file("imagen", "Foto")}<label><input type="checkbox" name="enInicio" /> Fila en inicio</label>
      <button className="btn">Crear categoría</button>
    </form>
    <Heading>Nuevo título</Heading>
    <form action={crearTitulo} className="panel flex flex-wrap gap-3">
      {input("nombre", "Nombre", true)}
      <select name="categoryId" required className="field"><option value="">Categoría</option>{opts}</select>
      {input("anio", "Año")}{input("pais", "País")}{input("idioma", "Idioma")}{input("generos", "Géneros (separados por coma)")}{input("sinopsis", "Sinopsis")}
      <select name="estado" className="field"><option value="FINALIZADO">Finalizado</option><option value="EN_TRANSMISION">En transmisión</option></select>
      {file("imagen", "Portada")}{file("banner", "Banner ancho")}<label><input type="checkbox" name="destacado" /> Destacado</label>
      <button className="btn">Crear título</button>
    </form>
    <Heading>Últimos títulos</Heading>
    <ul>{titles.map((t) => <li key={t.id} className="flex justify-between border-b border-white/10 py-2">{t.nombre}<form action={borrarTitulo}><input type="hidden" name="id" value={t.id} /><button className="text-sm text-red-400">Borrar</button></form></li>)}</ul>
  </>);
}
