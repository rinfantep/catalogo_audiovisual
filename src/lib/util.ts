export type Cat = { id: number; nombre: string; parentId: number | null };
// sin acentos, minúsculas y k=c: "Turka" encuentra "Turca"
export const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/k/g, "c");
export const path = (all: Cat[], id: number): string[] => {
  const c = all.find((x) => x.id === id);
  return c ? [...(c.parentId ? path(all, c.parentId) : []), c.nombre] : [];
};
export const branch = (all: Cat[], id: number): number[] =>
  [id, ...all.filter((c) => c.parentId === id).flatMap((c) => branch(all, c.id))];
