"use client";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
export type P = { id: number; nombre: string; imagen: string | null };
export const leer = (): P[] => { try { return JSON.parse(localStorage.getItem("favs") ?? "[]"); } catch { return []; } };
export function Poster({ t }: { t: P }) {
  const [fav, setFav] = useState(false);
  useEffect(() => setFav(leer().some((x) => x.id === t.id)), [t.id]);
  function toggle() {
    const rest = leer().filter((x) => x.id !== t.id);
    try { localStorage.setItem("favs", JSON.stringify(fav ? rest : [...rest, { id: t.id, nombre: t.nombre, imagen: t.imagen }])); } catch {}
    setFav(!fav);
  }
  return (
    <figure className="relative">
      <div className="grid aspect-[9/10] place-items-center overflow-hidden rounded-xl border border-white/15 bg-gradient-to-b from-slate-700 to-slate-950">
        {t.imagen ? <img src={t.imagen} alt={t.nombre} loading="lazy" className="h-full w-full object-cover" /> : <span className="p-2 text-center font-serif text-2xl uppercase">{t.nombre}</span>}
      </div>
      <button onClick={toggle} aria-label="Favorito" aria-pressed={fav} className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5"><Heart className={`size-4 ${fav ? "fill-fuchsia-500 text-fuchsia-500" : ""}`} /></button>
      <figcaption className="mt-2 truncate text-center text-xs font-medium">{t.nombre}</figcaption>
    </figure>
  );
}
