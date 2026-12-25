import Link from "next/link";
import { Play, MapPin, Clock, MessageCircle } from "lucide-react";
import { getNegocio } from "@/lib/info";
const links = [["Inicio", "/"], ["Categorías", "/categorias"], ["Favoritos", "/favoritos"], ["Recientes", "/catalogo"], ["Acerca de", "/acerca"]];
export default async function Footer() {
  const n = await getNegocio();
  const wa = n.telefono.replace(/\D/g, "");
  return (
    <footer className="mt-10 border-t border-violet-500/30 bg-gradient-to-b from-[#0c0a26] to-[#040616]">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 text-sm text-white/70 md:grid-cols-3">
        <div className="space-y-3">
          <p className="flex items-center gap-2 text-xl font-extrabold text-white"><Play className="size-8 fill-violet-600 text-fuchsia-500" />{n.nombre}</p>
          <p className="max-w-xs leading-relaxed">{n.descripcion}</p>
        </div>
        <nav>
          <h3 className="mb-3 font-bold text-white">Explorar</h3>
          <ul className="grid grid-cols-2 gap-2">{links.map(([t, h]) => <li key={h}><Link href={h} className="hover:text-fuchsia-400">{t}</Link></li>)}</ul>
        </nav>
        <address className="space-y-3 not-italic">
          <h3 className="font-bold text-white">Visítanos</h3>
          {n.direccion && <p className="flex gap-2"><MapPin className="size-5 shrink-0 text-violet-400" />{n.direccion}</p>}
          {n.horario && <p className="flex gap-2"><Clock className="size-5 shrink-0 text-violet-400" />{n.horario}</p>}
          {wa && <a href={`https://wa.me/${wa}`} className="btn"><MessageCircle className="size-4" />Escríbenos</a>}
        </address>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-white/50">© {new Date().getFullYear()} {n.nombre}. Tu catálogo, tu mundo 💜</p>
    </footer>
  );
}
