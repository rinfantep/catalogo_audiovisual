"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { put } from "@vercel/blob";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { norm, path } from "@/lib/util";
async function guard() { if (!isAdmin((await headers()).get("authorization"))) throw new Error("No autorizado"); }
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
async function upload(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || !file.size) return null;
  const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[file.type];
  if (!ext) throw new Error("Solo JPG, PNG o WebP");
  const name = `${crypto.randomUUID()}.${ext}`;
  const blob = await put(name, file, { access: "public", contentType: file.type });
  return blob.url;
}
export async function crearCategoria(f: FormData) {
  await guard();
  const nombre = str(f, "nombre"), parentId = Number(f.get("parentId")) || null;
  await db.category.create({ data: { nombre, parentId, slug: `${norm(nombre).replace(/\W+/g, "-")}-${Date.now()}`, enInicio: f.has("enInicio"), imagen: await upload(f.get("imagen")) } });
  revalidatePath("/", "layout");
}
export async function crearTitulo(f: FormData) {
  await guard();
  const cats = await db.category.findMany();
  const nombre = str(f, "nombre"), categoryId = Number(f.get("categoryId"));
  const pais = str(f, "pais"), idioma = str(f, "idioma"), anio = Number(f.get("anio")) || null;
  const generos = str(f, "generos").split(",").map((g) => g.trim()).filter(Boolean);
  const estado = str(f, "estado") === "EN_TRANSMISION" ? "EN_TRANSMISION" as const : "FINALIZADO" as const;
  const words = estado === "FINALIZADO" ? "finalizado finalizada finalizados finalizadas" : "en transmision";
  await db.title.create({ data: {
    nombre, categoryId, anio, estado, generos, pais: pais || null, idioma: idioma || null,
    sinopsis: str(f, "sinopsis") || null, destacado: f.has("destacado"),
    imagen: await upload(f.get("imagen")), banner: await upload(f.get("banner")),
    busqueda: norm([nombre, ...path(cats, categoryId), pais, idioma, anio, ...generos, words].join(" ")),
  } });
  revalidatePath("/", "layout");
}
export async function borrarTitulo(f: FormData) {
  await guard();
  await db.title.delete({ where: { id: Number(f.get("id")) } });
  revalidatePath("/", "layout");
}
export async function editarCategoria(f: FormData) {
  await guard();
  const imagen = await upload(f.get("imagen"));
  await db.category.update({ where: { id: Number(f.get("id")) }, data: { enInicio: f.has("enInicio"), ...(imagen && { imagen }) } });
  revalidatePath("/", "layout");
}
export async function borrarCategoria(f: FormData) {
  await guard();
  // solo borra si está vacía: sin subcategorías ni títulos
  await db.category.deleteMany({ where: { id: Number(f.get("id")), children: { none: {} }, titles: { none: {} } } });
  revalidatePath("/", "layout");
}
