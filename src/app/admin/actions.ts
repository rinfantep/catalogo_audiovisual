"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { put, del } from "@vercel/blob";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { norm, path, branch } from "@/lib/util";
async function guard() { if (!isAdmin((await headers()).get("authorization"))) throw new Error("No autorizado"); }
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const drop = async (...urls: (string | null | undefined)[]) => { for (const u of urls) if (u?.startsWith("https://")) await del(u).catch(() => {}); };
async function upload(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || !file.size) return null;
  const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[file.type];
  if (!ext) throw new Error("Solo JPG, PNG o WebP");
  return (await put(`${crypto.randomUUID()}.${ext}`, file, { access: "public", contentType: file.type })).url;
}
const CON_ESTADO = [
  "Serie",
  "Novela",
  "Miniserie",
  "Anime",
  "Dibujos animados",
  "Show",
  "Reality",
  "Concurso",
  "Talk show",
  "Humorístico",
];
const estadoDe = (v: unknown) =>
  v === "EN_TRANSMISION"
    ? ("EN_TRANSMISION" as const)
    : v === "FINALIZADO"
      ? ("FINALIZADO" as const)
      : null;
type T = {
  nombre: string;
  categoryId: number;
  pais: string | null;
  idioma: string | null;
  anio: number | null;
  generos: string[];
  estado: string | null;
  temas?: string[];
};
async function indice(t: T) {
  const cats = await db.category.findMany();
  return norm(
    [
      t.nombre,
      ...path(cats, t.categoryId),
      t.pais,
      t.idioma,
      t.anio,
      ...t.generos,
      ...(t.temas ?? []),
      t.estado === "FINALIZADO"
        ? "finalizado finalizada finalizados finalizadas"
        : t.estado === "EN_TRANSMISION"
          ? "en transmision"
          : "",
    ].join(" "),
  );
}
export async function guardarCategoria(f: FormData) {
  await guard();
  const id = Number(f.get("id")), nombre = str(f, "nombre"), imagen = await upload(f.get("imagen"));
  const data = { nombre, enInicio: f.has("enInicio"), ...(imagen && { imagen }) };
  if (id) {
    const old = await db.category.findUnique({ where: { id } });
    await db.category.update({ where: { id }, data });
    if (imagen) await drop(old?.imagen);
    if (old?.nombre !== nombre) {
      const ids = branch(await db.category.findMany(), id);
      for (const t of await db.title.findMany({ where: { categoryId: { in: ids } } }))
        await db.title.update({ where: { id: t.id }, data: { busqueda: await indice(t) } });
    }
  } else await db.category.create({ data: { ...data, parentId: Number(f.get("parentId")) || null, slug: `${norm(nombre).replace(/\W+/g, "-")}-${Date.now()}` } });
  revalidatePath("/", "layout");
}
export async function borrarCategoria(f: FormData) {
  await guard();
  const where = { id: Number(f.get("id")), children: { none: {} }, titles: { none: {} } };
  const c = await db.category.findFirst({ where });
  if (c) { await db.category.delete({ where: { id: c.id } }); await drop(c.imagen); }
  revalidatePath("/", "layout");
}
export async function guardarTitulo(f: FormData) {
  await guard();
  const id = Number(f.get("id"));
  if (f.has("porNombre")) {
    const hit = await db.title.findFirst({ where: { imagen: null, nombre: { equals: str(f, "nombre"), mode: "insensitive" } } });
    if (hit) {
      await db.title.update({ where: { id: hit.id }, data: { imagen: await upload(f.get("imagen")) } });
      return revalidatePath("/", "layout");
    }
  }
  const base = {
    nombre: str(f, "nombre"),
    categoryId: Number(f.get("categoryId")),
    anio: Number(f.get("anio")) || null,
    pais: str(f, "pais") || null,
    idioma: str(f, "idioma") || null,
    generos: str(f, "generos")
      .split(",")
      .map((g) => g.trim())
      .filter(Boolean),
    estado: estadoDe(str(f, "estado")),
  };
  const imagen = await upload(f.get("imagen")), banner = await upload(f.get("banner"));
  const temas = id ? (await db.title.findUnique({ where: { id } }))?.temas : [];
  const data = { ...base, busqueda: await indice({ ...base, temas }), sinopsis: str(f, "sinopsis") || null, destacado: f.has("destacado"), ...(imagen && { imagen }), ...(banner && { banner }) };
  if (id) {
    const old = await db.title.findUnique({ where: { id } });
    await db.title.update({ where: { id }, data });
    await drop(imagen && old?.imagen, banner && old?.banner);
  } else await db.title.create({ data });
  revalidatePath("/", "layout");
  if (id) redirect("/admin?tab=titulos");
}
export async function borrarTitulo(f: FormData) {
  await guard();
  const t = await db.title.delete({ where: { id: Number(f.get("id")) } });
  await drop(t.imagen, t.banner);
  revalidatePath("/", "layout");
}
export async function guardarNegocio(f: FormData) {
  await guard();
  const data = { nombre: str(f, "nombre"), direccion: str(f, "direccion"), telefono: str(f, "telefono"), horario: str(f, "horario"), descripcion: str(f, "descripcion"), extra: str(f, "extra") };
  await db.negocio.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  revalidatePath("/", "layout");
}
type J = {
  titulo?: string;
  clave?: string;
  tipo?: string;
  anio?: number | null;
  pais?: string[];
  generos?: string[];
  temas?: string[];
  sinopsis?: string;
  estado?: string;
  claves_anteriores?: string[];
};
const PLURAL: Record<string, string> = {
  Serie: "Series",
  Película: "Películas",
  Miniserie: "Miniseries",
  Documental: "Documentales",
  Anime: "Animes",
  "Dibujos animados": "Animados",
  Show: "Shows",
  "Video musical": "Videos musicales",
  Concierto: "Conciertos",
  Novela: "Novelas",
};
async function categoria(nombre: string, parentId: number | null = null) {
  const hit = (await db.category.findMany({ where: { parentId } })).find((c) => norm(c.nombre) === norm(nombre));
  return hit ?? db.category.create({ data: { nombre, parentId, slug: `${norm(nombre).replace(/\W+/g, "-")}-${crypto.randomUUID().slice(0, 8)}` } });
}
export async function importarJson(_: string, f: FormData) {
  await guard();
  let lista: J[];
  try { lista = JSON.parse(await (f.get("json") as File).text()).titulos; } catch { return "El archivo no es un JSON válido."; }
  if (!Array.isArray(lista)) return "Falta la lista \"titulos\".";
  let nuevos = 0, actualizados = 0;
  const fallos: string[] = [];
  for (const j of lista) {
    try {
      const nombre = String(j.titulo ?? "").replace(/[\s-]+$/, "").trim();
      if (!nombre) continue;
      const generos = j.generos ?? [], temas = j.temas ?? [], pais = j.pais?.[0] ?? null;
      const clave = j.clave || null;
      const antes = j.claves_anteriores ?? [];
      const old =
        (clave
          ? await db.title.findUnique({ where: { clave } })
          : null) ??
        (antes.length
          ? await db.title.findFirst({ where: { clave: { in: antes } } })
          : null) ??
        (await db.title.findFirst({
          where: {
            clave: null,
            nombre: { equals: nombre, mode: "insensitive" },
          },
        }));
      // si cambió el tipo, también cambia de categoría
      const tipoDe = (c: string) => c.split("|").pop();
      const cambioTipo =
        !!old?.clave &&
        !!clave &&
        !clave.startsWith("saga|") &&
        tipoDe(old.clave) !== tipoDe(clave);
      let categoryId = cambioTipo ? undefined : old?.categoryId;
      if (!categoryId) {
        const novela = j.tipo === "Novela" || generos.includes("Novela");
        let cat = await categoria(novela ? "Novelas" : j.tipo ? PLURAL[j.tipo] ?? j.tipo : "Sin clasificar");
        if (novela && pais) cat = await categoria(`${pais}s`, cat.id);
        categoryId = cat.id;
      }
      // lo vacío del JSON no borra lo que ya tenías
      const t = {
        nombre,
        categoryId,
        clave,
        pais: pais ?? old?.pais ?? null,
        idioma: old?.idioma ?? null,
        anio: j.anio ?? old?.anio ?? null,
        sinopsis: j.sinopsis || old?.sinopsis || null,
        generos: generos.length ? generos : (old?.generos ?? []),
        temas: temas.length ? temas : (old?.temas ?? []),
        estado:
          j.tipo && !CON_ESTADO.includes(j.tipo)
            ? null
            : (estadoDe(j.estado) ?? old?.estado ?? estadoDe(f.get("estado"))),
      };
      const data = { ...t, busqueda: await indice(t) };
      if (old) { await db.title.update({ where: { id: old.id }, data }); actualizados++; }
      else { await db.title.create({ data }); nuevos++; }
    } catch { fallos.push(String(j.titulo)); }
  }
  revalidatePath("/", "layout");
  return `${nuevos} nuevos, ${actualizados} actualizados.${fallos.length ? ` Fallaron: ${fallos.join(", ")}` : ""}`;
}
export async function cambiarEstado(f: FormData) {
  await guard();
  const t = await db.title.findUniqueOrThrow({ where: { id: Number(f.get("id")) } });
  const estado =
    t.estado === null
      ? ("FINALIZADO" as const)
      : t.estado === "FINALIZADO"
        ? ("EN_TRANSMISION" as const)
        : null;
  await db.title.update({ where: { id: t.id }, data: { estado, busqueda: await indice({ ...t, estado }) } });
  revalidatePath("/", "layout");
}

export async function vaciarImportados() {
  await guard();
  await db.title.deleteMany({
    where: { imagen: null, banner: null, clave: { not: null } },
  });
  revalidatePath("/", "layout");
}
