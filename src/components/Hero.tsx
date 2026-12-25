"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Play, Info } from "lucide-react";
type S = { id: number; nombre: string; etiqueta: string; sinopsis: string | null; img: string | null };
export default function Hero({ slides }: { slides: S[] }) {
  const [i, set] = useState(0);
  const n = slides.length;
  useEffect(() => {
    if (n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => set((i + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [i, n]);
  const s = slides[i % n];
  if (!s) return null;
  const [first, ...rest] = s.nombre.split(" ");
  return (
    <section className="relative flex h-72 items-center overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-r from-[#12072e] to-[#5b2a5e] px-6 sm:px-11">
      {s.img && <img src={s.img} alt="" className="absolute right-0 h-full w-full object-cover object-top sm:w-auto sm:max-w-full sm:[mask-image:linear-gradient(to_right,transparent,black_30%)]" />}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0b0620] via-[#0b0620]/60 to-transparent" />
      <div className="relative max-w-sm">
        <span className="rounded-full bg-violet-700/70 px-3 py-1 text-xs font-semibold">{s.etiqueta}</span>
        <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">{first} <span className="bg-gradient-to-r from-fuchsia-500 to-sky-400 bg-clip-text text-transparent">{rest.join(" ")}</span></h1>
        <p className="mt-2 line-clamp-2">{s.sinopsis ?? "Una historia de amor que desafía el destino..."}</p>
        <div className="mt-5 flex gap-3"><Link href="/catalogo" className="btn"><Play className="size-4 fill-white" />Ver Catálogo</Link><Link href={`/catalogo?q=${encodeURIComponent(s.nombre)}`} aria-label="Información" className="field"><Info className="size-5" /></Link></div>
      </div>
      {n > 1 && <div className="absolute bottom-4 right-3 flex items-center gap-2">
        {slides.map((x, k) => <button key={x.id} aria-label={`Ir a ${x.nombre}`} onClick={() => set(k)} className={`size-2.5 rounded-full ${k === i ? "bg-violet-500" : "bg-white/60"}`} />)}
        <button aria-label="Anterior" className="field ml-3 px-2" onClick={() => set((i + n - 1) % n)}><ArrowLeft className="size-4" /></button>
        <button aria-label="Siguiente" className="field px-2" onClick={() => set((i + 1) % n)}><ArrowRight className="size-4" /></button>
      </div>}
    </section>
  );
}
