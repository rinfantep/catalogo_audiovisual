"use client";
import { useActionState, useState } from "react";
import { guardarTitulo, importarJson } from "./actions";
export const Borrar = ({ action }: { action: (f: FormData) => Promise<void> }) =>
  <button formAction={action} formNoValidate onClick={(e) => { if (!confirm("¿Borrar? No se puede deshacer.")) e.preventDefault(); }} className="cursor-pointer text-sm text-red-400">Borrar</button>;
async function reducir(file: File) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1000 / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement("canvas"), { width: img.width * k, height: img.height * k });
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), "image/webp", 0.85));
  return new File([blob], "foto.webp", { type: blob.type });
}
export function Lote({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function subir(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, base = new FormData(form);
    const files = base.getAll("fotos") as File[], fallos: string[] = [];
    setBusy(true);
    for (const [i, file] of files.entries()) {
      setMsg(`Subiendo ${i + 1} de ${files.length}...`);
      try {
        const f = new FormData();
        base.forEach((v, k) => { if (k !== "fotos") f.append(k, v); });
        f.set("nombre", file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));
        f.set("imagen", await reducir(file));
        f.set("porNombre", "1");
        await guardarTitulo(f);
      } catch { fallos.push(file.name); }
    }
    setMsg(fallos.length ? `No se subieron: ${fallos.join(", ")}` : `${files.length} fotos subidas`);
    setBusy(false); form.reset();
  }
  return <form onSubmit={subir} className="panel grid gap-3 sm:grid-cols-3">{children}
    <input type="file" name="fotos" multiple required accept="image/*" className="field sm:col-span-3" />
    <button disabled={busy} className="btn disabled:opacity-50">Subir fotos</button><p role="status" className="self-center text-sm sm:col-span-2">{msg}</p>
  </form>;
}
export function Importar() {
  const [msg, action, busy] = useActionState(importarJson, "");
  return (
    <form action={action} className="panel grid max-w-2xl gap-3">
      <input
        type="file"
        name="json"
        accept=".json,application/json"
        required
        className="field"
      />
      <label className="grid gap-1 text-xs text-white/70">
        Estado para series y novelas nuevas
        <select name="estado" defaultValue="" className="field">
          <option value="">Ninguno</option>
          <option value="FINALIZADO">Finalizado</option>
          <option value="EN_TRANSMISION">En transmisión</option>
        </select>
      </label>
      <button disabled={busy} className="btn disabled:opacity-50">
        {busy ? "Importando..." : "Importar JSON"}
      </button>
      <p role="status" className="text-sm">
        {msg}
      </p>
    </form>
  );
}
