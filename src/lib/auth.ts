export function isAdmin(header: string | null) {
  const { ADMIN_USER, ADMIN_PASSWORD } = process.env;
  return !!ADMIN_PASSWORD && header === "Basic " + btoa(`${ADMIN_USER}:${ADMIN_PASSWORD}`);
}
