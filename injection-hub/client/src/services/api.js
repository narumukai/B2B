export async function getMachines(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`/api/machines${query ? `?${query}` : ""}`);
  if (!res.ok) throw new Error("Could not load machines");
  return res.json();
}
