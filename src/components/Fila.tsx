"use client";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
export default function Fila({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const next = () => { const e = ref.current!; e.scrollTo({ left: e.scrollLeft + e.clientWidth >= e.scrollWidth - 5 ? 0 : e.scrollLeft + e.clientWidth, behavior: "smooth" }); };
  return <div className="relative"><div ref={ref} className="grid auto-cols-[45%] grid-flow-col gap-3 overflow-x-auto sm:auto-cols-[30%] xl:auto-cols-[15.8%]">{children}</div>
    <button onClick={next} aria-label="Siguientes" className="field absolute -right-2 top-1/3 px-2"><ArrowRight className="size-4" /></button></div>;
}
