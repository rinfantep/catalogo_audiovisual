import "dotenv/config";
import { db } from "../src/lib/db";
import { norm } from "../src/lib/util";
const slug = (s: string) => norm(s).replace(/\s+/g, "-");
async function cat(nombre: string, parentId?: number, enInicio = false) {
  return db.category.upsert({ where: { slug: slug(nombre) }, update: {}, create: { nombre, slug: slug(nombre), parentId, enInicio } });
}
const series = await cat("Series", undefined, true);
const novelas = await cat("Novelas");
for (const n of ["Películas", "Shows", "Música"]) await cat(n);
const turcas = await cat("Turcas", novelas.id, true);
for (const n of ["Colombianas", "Mexicanas"]) await cat(n, novelas.id);
if (!(await db.title.count()))
  for (const [nombre, c, pais, path] of [
    ...["Destino", "Amor Infinito", "Kara Sevda", "Sila"].map((n) => [n, turcas.id, "Turquía", "novelas turcas"] as const),
    ...["Breaking Bad", "La Casa de Papel"].map((n) => [n, series.id, "", "series"] as const),
  ])
    await db.title.create({ data: { nombre, categoryId: c, pais: pais || null, destacado: nombre === "Amor Infinito", busqueda: norm(`${nombre} ${path} ${pais} finalizado finalizada finalizadas finalizados`) } });
await db.$disconnect();
