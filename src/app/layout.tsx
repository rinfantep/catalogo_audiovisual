import "./globals.css";
import Link from "next/link";
import { getNegocio } from "@/lib/info";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { Inter } from "next/font/google";
import { Play, Search, User } from "lucide-react";
const font = Inter({ subsets: ["latin"], variable: "--font" });
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: `${(await getNegocio()).nombre} | Tu mundo audiovisual` };
}
const Logo = ({ nombre }: { nombre: string }) => <><Play className="size-10 fill-violet-600 text-fuchsia-500" /><b className="text-lg">{nombre}</b></>;
export default async function Layout({ children }: { children: React.ReactNode }) {
  const negocio = await getNegocio();
  return (
    <html lang="es" className={font.variable}><body>
      <div className="flex">
        <aside className="hidden w-40 shrink-0 border-r border-white/10 p-3.5 lg:block">
          <Link href="/" className="my-3 flex flex-col items-center gap-1"><Logo nombre={negocio.nombre} /></Link>
          <Nav />
          <div className="panel mt-24 text-center text-sm"><p className="text-4xl">🚀</p><b>Tu mundo</b><br />audiovisual en un solo lugar<p>💜</p></div>
        </aside>
        <div className="min-w-0 flex-1 p-4">
          <header className="mb-3 flex items-center justify-between gap-3">
            <form action="/catalogo" className="field flex w-full max-w-xl items-center gap-3 py-2.5"><Search className="size-5" /><input name="q" aria-label="Buscar" placeholder="Buscar novelas, series, películas..." className="w-full bg-transparent outline-none" /></form>
            <Link href="/admin" aria-label="Admin" className="rounded-full bg-violet-600 p-2.5"><User className="size-5" /></Link>
          </header>
          <Nav movil />
          <main className="space-y-5">{children}</main>
        </div>
      </div>
      <Footer />
    </body></html>
  );
}
