import Link from "next/link";
import { getNegocio } from "@/lib/info";
import { db } from "@/lib/db";
import { norm, path } from "@/lib/util";
import { Heading } from "@/components/ui";
import {
  guardarCategoria,
  guardarTitulo,
  borrarCategoria,
  borrarTitulo,
  guardarNegocio,
  cambiarEstado,
  vaciarImportados,
} from "./actions";
import { Borrar, Lote, Importar } from "./client";
const input = (name: string, label: string, value?: string | number | null, required = false) =>
  <label className="grid gap-1 text-xs text-white/70">{label}<input name={name} defaultValue={value ?? ""} required={required} className="field" /></label>;
const file = (name: string, label: string) =>
  <label className="grid gap-1 text-xs text-white/70">{label}<input type="file" name={name} accept="image/jpeg,image/png,image/webp" className="field file:mr-2 file:rounded-full file:border-0 file:bg-violet-600 file:px-3 file:text-white" /></label>;
const thumb = (src: string | null) => src ? <img src={src} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-lg bg-white/10">🎬</span>;
export default async function Admin({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const { tab = "resumen", edit, q = "" } = await searchParams;
  const cats = await db.category.findMany({ orderBy: { id: "asc" }, include: { _count: { select: { children: true, titles: true } } } });
  const opts = cats.map((c) => [c.id, path(cats, c.id).join(" › ")] as const).sort((a, b) => a[1].localeCompare(b[1])).map(([id, n]) => <option key={id} value={id}>{n}</option>);
  const t = edit ? await db.title.findUnique({ where: { id: Number(edit) } }) : null;
  const titles = await db.title.findMany({ where: { busqueda: { contains: norm(q) } }, orderBy: { id: "desc" }, take: 60 });
  const stats = [["Categorías", cats.length], ["Títulos", await db.title.count()], ["En transmisión", await db.title.count({ where: { estado: "EN_TRANSMISION" } })], ["Sin foto", await db.title.count({ where: { imagen: null } })]];
  const select = (value?: number) => <label className="grid gap-1 text-xs text-white/70">Categoría<select name="categoryId" required defaultValue={value ?? ""} className="field"><option value="">Elige una</option>{opts}</select></label>;
  const comunes = (
    <>
      {input("anio", "Año", t?.anio)}
      {input("pais", "País", t?.pais)}
      {input("idioma", "Idioma", t?.idioma)}
      {input("generos", "Géneros (separados por coma)", t?.generos.join(", "))}
      <label className="grid gap-1 text-xs text-white/70">
        Estado
        <select name="estado" defaultValue={t?.estado ?? ""} className="field">
          <option value="">Ninguno</option>
          <option value="FINALIZADO">Finalizado</option>
          <option value="EN_TRANSMISION">En transmisión</option>
        </select>
      </label>
    </>
  );
  const neg = await getNegocio();
  const area = (name: string, label: string, value: string) => <label className="grid gap-1 text-xs text-white/70">{label}<textarea name={name} defaultValue={value} rows={4} className="field !rounded-2xl" /></label>;
  return (
    <>
      <div className="panel flex flex-wrap items-center gap-2 bg-gradient-to-r from-violet-950 to-[#0a0d22]">
        <h1 className="mr-auto text-xl font-bold">Panel de administración</h1>
        {[
          ["resumen", "Resumen"],
          ["categorias", "Categorías"],
          ["titulos", "Títulos"],
          ["lote", "Subir varios"],
          ["negocio", "Mi negocio"],
          ["importar", "Importar JSON"],
        ].map(([k, n]) => (
          <Link
            key={k}
            href={`/admin?tab=${k}`}
            className={tab === k ? "btn" : "field"}
          >
            {n}
          </Link>
        ))}
      </div>
      {tab === "resumen" && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map(([n, v]) => (
            <div key={n} className="panel">
              <p className="text-4xl font-extrabold text-violet-400">{v}</p>
              <p className="text-sm">{n}</p>
            </div>
          ))}
        </div>
      )}
      {tab === "categorias" && (
        <>
          <Heading>Nueva categoría</Heading>
          <form
            action={guardarCategoria}
            className="panel grid items-end gap-3 sm:grid-cols-3"
          >
            {input("nombre", "Nombre", "", true)}
            <label className="grid gap-1 text-xs text-white/70">
              Dentro de
              <select name="parentId" className="field">
                <option value="">Es principal</option>
                {opts}
              </select>
            </label>
            {file("imagen", "Foto")}
            <label className="text-sm">
              <input type="checkbox" name="enInicio" /> Fila en inicio
            </label>
            <button className="btn">Crear categoría</button>
          </form>
          <Heading>Tus categorías</Heading>
          <div className="grid gap-3 xl:grid-cols-2">
            {cats.map((c) => (
              <form
                key={`${c.id}${c.nombre}${c.enInicio}`}
                action={guardarCategoria}
                className="panel grid gap-3"
              >
                <input type="hidden" name="id" value={c.id} />
                <div className="flex items-center gap-3">
                  {thumb(c.imagen)}
                  <p className="text-sm font-semibold">
                    {path(cats, c.id).join(" › ")}
                    <span className="block text-xs font-normal text-white/50">
                      {c._count.titles} títulos, {c._count.children}{" "}
                      subcategorías
                    </span>
                  </p>
                </div>
                {input("nombre", "Nombre", c.nombre, true)}
                {file("imagen", "Cambiar foto")}
                <div className="flex items-center justify-between gap-3">
                  <label className="text-sm">
                    <input
                      type="checkbox"
                      name="enInicio"
                      defaultChecked={c.enInicio}
                    />{" "}
                    Fila en inicio
                  </label>
                  {c._count.titles + c._count.children === 0 && (
                    <Borrar action={borrarCategoria} />
                  )}
                  <button className="btn">Guardar</button>
                </div>
              </form>
            ))}
          </div>
        </>
      )}
      {tab === "titulos" && (
        <>
          <Heading>{t ? `Editar: ${t.nombre}` : "Nuevo título"}</Heading>
          <form
            key={t?.id ?? "nuevo"}
            action={guardarTitulo}
            className="panel grid items-end gap-3 sm:grid-cols-3"
          >
            {t && <input type="hidden" name="id" value={t.id} />}
            {input("nombre", "Nombre", t?.nombre, true)}
            {select(t?.categoryId)}
            {comunes}
            <div className="sm:col-span-3">
              {area("sinopsis", "Sinopsis", t?.sinopsis ?? "")}
            </div>
            {file("imagen", "Portada")}
            {file("banner", "Banner ancho")}
            <label className="text-sm">
              <input
                type="checkbox"
                name="destacado"
                defaultChecked={t?.destacado}
              />{" "}
              Destacado en el carrusel
            </label>
            <button className="btn">
              {t ? "Guardar cambios" : "Crear título"}
            </button>
            {t && (
              <Link href="/admin?tab=titulos" className="text-sm">
                Cancelar
              </Link>
            )}
          </form>
          <form className="flex gap-2">
            <input type="hidden" name="tab" value="titulos" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Buscar título..."
              className="field flex-1"
            />
            <button className="btn">Buscar</button>
          </form>
          <div className="grid gap-2 xl:grid-cols-2">
            {titles.map((x) => (
              <form key={x.id} className="panel flex items-center gap-3 p-2">
                <input type="hidden" name="id" value={x.id} />
                {thumb(x.imagen)}
                <p className="mr-auto text-sm">
                  {x.nombre}
                  <span className="block text-xs text-white/50">
                    {path(cats, x.categoryId).join(" › ")}
                  </span>
                </p>
                <Link
                  href={`/admin?tab=titulos&edit=${x.id}`}
                  className="text-sm text-violet-400"
                >
                  Editar
                </Link>
                <button
                  formAction={cambiarEstado}
                  title="Cambiar estado"
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs ${x.estado === "EN_TRANSMISION" ? "bg-emerald-600" : "bg-white/10"}`}
                >
                  {x.estado === "FINALIZADO"
                    ? "Finalizado"
                    : x.estado === "EN_TRANSMISION"
                      ? "En transmisión"
                      : "Sin estado"}
                </button>
                <Borrar action={borrarTitulo} />
              </form>
            ))}
          </div>
        </>
      )}
      {tab === "negocio" && (
        <>
          <Heading>Datos del negocio y Acerca de</Heading>
          <form
            key={JSON.stringify(neg)}
            action={guardarNegocio}
            className="panel grid max-w-2xl gap-3"
          >
            {input("nombre", "Nombre", neg.nombre, true)}
            {input("direccion", "Dirección", neg.direccion)}
            {input("telefono", "WhatsApp (con código de país)", neg.telefono)}
            {input("horario", "Horario", neg.horario)}
            {area("descripcion", "Sobre el negocio", neg.descripcion)}
            {area(
              "extra",
              "Información adicional (precios, ofertas, cómo pedir)",
              neg.extra,
            )}
            <button className="btn justify-self-start">Guardar</button>
          </form>
        </>
      )}
      {tab === "importar" && (
        <>
          <Heading>Importar catálogo</Heading>
          <Importar />
          <form className="panel flex max-w-2xl items-center justify-between gap-3 text-sm">
            Quitar todo lo importado que no tiene foto{" "}
            <Borrar action={vaciarImportados} />
          </form>
        </>
      )}
      {tab === "lote" && (
        <>
          <Heading>Subir varios a la vez</Heading>
          <p className="text-sm text-white/70">
            Si ya existe un título sin foto con el nombre del archivo, se le
            pone la foto. Si no, se crea con los datos de abajo.
          </p>
          <Lote>
            {select()}
            {comunes}
          </Lote>
        </>
      )}
    </>
  );
}
