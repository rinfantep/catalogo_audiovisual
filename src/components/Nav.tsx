"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Heart, Clock, Info } from "lucide-react";
const items = [["Inicio", "/", Home], ["Categorías", "/categorias", LayoutGrid], ["Favoritos", "/favoritos", Heart], ["Recientes", "/catalogo", Clock], ["Acerca de", "/acerca", Info]] as const;
export default function Nav({ movil }: { movil?: boolean }) {
  const actual = usePathname();
  return <nav className={movil ? "mb-3 flex gap-2 overflow-x-auto lg:hidden" : "mt-8 space-y-1"}>
    {items.map(([t, h, I]) => <Link key={h} href={h} aria-current={actual === h ? "page" : undefined}
      className={`${movil ? "field whitespace-nowrap" : "flex items-center gap-3 rounded-xl p-2.5 text-xs hover:bg-violet-900/50"} ${actual === h ? "!bg-violet-700/70" : ""}`}>
      {!movil && <I className="size-5" />}{t}</Link>)}
  </nav>;
}
