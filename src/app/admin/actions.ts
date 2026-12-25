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
type T = { nombre: string; categoryId: number; pais: string | null; idioma: string | null; anio: number | null; generos: string[]; estado: string };
async function indice(t: T) {
  const cats = await db.category.findMany();
  return norm([t.nombre, ...path(cats, t.categoryId), t.pais, t.idioma, t.anio, ...t.generos, t.estado === "FINALIZADO" ? "finalizado finalizada finalizados finalizadas" : "en transmision"].join(" "));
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
  const base = {
    nombre: str(f, "nombre"), categoryId: Number(f.get("categoryId")), anio: Number(f.get("anio")) || null,
    pais: str(f, "pais") || null, idioma: str(f, "idioma") || null,
    generos: str(f, "generos").split(",").map((g) => g.trim()).filter(Boolean),
    estado: str(f, "estado") === "EN_TRANSMISION" ? "EN_TRANSMISION" as const : "FINALIZADO" as const,
  };
  const imagen = await upload(f.get("imagen")), banner = await upload(f.get("banner"));
  const data = { ...base, busqueda: await indice(base), sinopsis: str(f, "sinopsis") || null, destacado: f.has("destacado"), ...(imagen && { imagen }), ...(banner && { banner }) };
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
