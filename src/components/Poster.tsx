"use client";
import { useEffect, useRef, useState } from "react";
import { Heart, BookOpen, X, Tv, Clapperboard, Music, Mic, Sparkles, Globe, Film } from "lucide-react";
const ESTILOS = [
  ["serie", "from-red-700", Tv], ["novela", "from-fuchsia-700", Heart], ["pelicula", "from-blue-700", Clapperboard],
  ["anima", "from-amber-600", Sparkles], ["anime", "from-rose-700", Sparkles], ["documental", "from-emerald-700", Globe],
  ["show", "from-orange-600", Mic], ["music", "from-teal-600", Music], ["video", "from-pink-600", Music],
] as const;
type Cat = { nombre: string; parent?: { nombre: string } | null };
export type P = {
  id: number;
  nombre: string;
  imagen: string | null;
  sinopsis?: string | null;
  anio?: number | null;
  pais?: string | null;
  generos?: string[];
  estado?: string | null;
  category?: Cat;
};
export const leer = (): P[] => { try { return JSON.parse(localStorage.getItem("favs") ?? "[]"); } catch { return []; } };
export function Poster({ t }: { t: P }) {
  const [fav, setFav] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => setFav(leer().some((x) => x.id === t.id)), [t.id]);
  function toggle() {
    const rest = leer().filter((x) => x.id !== t.id);
    const { id, nombre, imagen, sinopsis, anio, pais, generos, estado, category } = t;
    try { localStorage.setItem("favs", JSON.stringify(fav ? rest : [...rest, { id, nombre, imagen, sinopsis, anio, pais, generos, estado, category }])); } catch {}
    setFav(!fav);
  }
  const grupo = t.category?.parent?.nombre ?? t.category?.nombre ?? "";
  const clave = grupo.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const [, color, Icono] = ESTILOS.find(([k]) => clave.includes(k)) ?? ["", "from-violet-700", Film] as const;
  const datos = [t.anio, t.pais, ...(t.generos ?? [])].filter(Boolean);
  return (
    <figure className="relative min-w-0">
      <div className="relative grid aspect-[9/10] place-items-center overflow-hidden rounded-xl border border-white/15 bg-gradient-to-b from-slate-700 to-slate-950">
        {t.imagen ? <img src={t.imagen} alt={t.nombre} loading="lazy" className="h-full w-full object-cover" /> : <div className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b ${color} to-[#070918] px-3 pb-10 text-center`}>
          <Icono className="size-9 text-white/70" />
          <span className="line-clamp-3 font-serif text-xl font-bold uppercase leading-tight drop-shadow">{t.nombre}</span>
          {t.anio && <span className="text-xs text-white/70">{t.anio}</span>}
          <span className="text-[10px] font-semibold tracking-[0.3em] text-white/40">COPIMAX</span>
        </div>}
        <button onClick={() => modal.current?.showModal()} className="absolute bottom-2 left-1/2 flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-black/70 px-3 py-1.5 text-xs font-semibold backdrop-blur hover:bg-violet-600"><BookOpen className="size-3.5" />Sinopsis</button>
      </div>
      <button onClick={toggle} aria-label="Favorito" aria-pressed={fav} className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5"><Heart className={`size-4 ${fav ? "fill-fuchsia-500 text-fuchsia-500" : ""}`} /></button>
      <figcaption className="mt-2 truncate text-center text-xs font-medium">{t.nombre}</figcaption>
      <dialog ref={modal} aria-label={t.nombre} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[min(92vw,46rem)] max-h-[88vh] overflow-y-auto rounded-3xl bg-gradient-to-br from-amber-300/60 via-violet-500/40 to-fuchsia-600/60 p-px text-white shadow-2xl shadow-violet-900/60 backdrop:bg-black/80 backdrop:backdrop-blur-sm">
        <div className="relative rounded-3xl bg-[#090b1f] sm:flex">
          {t.imagen && <img src={t.imagen} alt="" className="h-64 w-full rounded-t-3xl object-cover object-top sm:h-auto sm:w-2/5 sm:rounded-l-3xl sm:rounded-tr-none" />}
          <div className="flex-1 space-y-4 p-7">
            {t.estado && <span className="rounded-full border border-amber-300/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-200">{t.estado === "FINALIZADO" ? "Finalizado" : "En transmisión"}</span>}
            <h2 className="pr-8 font-serif text-3xl font-bold">{t.nombre}</h2>
            {datos.length > 0 && <p className="text-xs text-violet-300">{datos.join("  •  ")}</p>}
            <div className="h-px bg-gradient-to-r from-amber-300/70 to-transparent" />
            <p className="whitespace-pre-line leading-7 text-white/80">{t.sinopsis || "Aún no tenemos la sinopsis de este título."}</p>
          </div>
          <button onClick={() => modal.current?.close()} aria-label="Cerrar" className="absolute right-3 top-3 cursor-pointer rounded-full bg-black/60 p-2 hover:bg-fuchsia-600"><X className="size-4" /></button>
        </div>
      </dialog>
    </figure>
  );
}
