"use client";
import { useEffect, useState } from "react";
import { Poster, leer, type P } from "@/components/Poster";
export default function Favoritos() {
  const [items, set] = useState<P[] | null>(null);
  useEffect(() => set(leer()), []);
  if (!items) return null;
  return <><h1 className="text-xl font-bold">Tus favoritos</h1>
    {items.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">{items.map((t) => <Poster key={t.id} t={t} />)}</div> : <p>Toca el corazón de una portada para guardarla aquí.</p>}</>;
}
