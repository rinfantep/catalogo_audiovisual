import "./globals.css";
import Link from "next/link";
import { negocio } from "@/lib/negocio";
import { Inter } from "next/font/google";
import { Play, Home, LayoutGrid, Clock, Heart, Info, Search, User, Send } from "lucide-react";
const font = Inter({ subsets: ["latin"], variable: "--font" });
export const dynamic = "force-dynamic";
export const metadata = { title: `${negocio.nombre} | Tu mundo audiovisual` };
const nav = [["Inicio", "/", Home], ["Categorías", "/catalogo", LayoutGrid], ["Favoritos", "/favoritos", Heart], ["Recientes", "/catalogo", Clock], ["Acerca de", "/acerca", Info]] as const;
const Logo = () => <><Play className="size-10 fill-violet-600 text-fuchsia-500" /><b className="text-lg">{negocio.nombre}</b></>;
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={font.variable}><body>
      <div className="flex">
        <aside className="hidden w-40 shrink-0 border-r border-white/10 p-3.5 lg:block">
          <Link href="/" className="my-3 flex flex-col items-center gap-1"><Logo /></Link>
          <nav className="mt-8 space-y-1">{nav.map(([t, h, I], i) => <Link key={t} href={h} className={`flex items-center gap-3 rounded-xl p-2.5 text-xs hover:bg-violet-900/50 ${i ? "" : "bg-violet-900/60"}`}><I className="size-5" />{t}</Link>)}</nav>
          <div className="panel mt-24 text-center text-sm"><p className="text-4xl">🚀</p><b>Tu mundo</b><br />audiovisual en un solo lugar<p>💜</p></div>
        </aside>
        <div className="min-w-0 flex-1 p-4">
          <header className="mb-3 flex items-center justify-between gap-3">
            <form action="/catalogo" className="field flex w-full max-w-xl items-center gap-3 py-2.5"><Search className="size-5" /><input name="q" aria-label="Buscar" placeholder="Buscar novelas, series, películas..." className="w-full bg-transparent outline-none" /></form>
            <Link href="/admin" aria-label="Admin" className="rounded-full bg-violet-600 p-2.5"><User className="size-5" /></Link>
          </header>
          <nav className="mb-3 flex gap-2 overflow-x-auto lg:hidden">{nav.map(([t, h]) => <Link key={t} href={h} className="field whitespace-nowrap">{t}</Link>)}</nav>
          <main className="space-y-5">{children}</main>
        </div>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-6 py-4 text-xs">
        <span className="flex items-center gap-2"><Logo /></span>
        <nav className="flex gap-6">{nav.filter((n) => n[0] !== "Recientes").map(([t, h]) => <Link key={t} href={h}>{t}</Link>)}</nav>
        <address className="not-italic">📍 {negocio.direccion}</address>
        <span className="flex items-center gap-3"><Send className="size-5" /> Tu catálogo, tu mundo 💜</span>
      </footer>
    </body></html>
  );
}
