export function admitted(
  user?: { id?: number | string; role?: string | null } | null,
) {
  return user?.role === "super-admin" || user?.role === "cgp-operator";
}
