/** Supabase restituisce al massimo 1000 righe per volta: qui si leggono tutte. */
const PAGE = 1000;

/** `page` deve avere un ordinamento stabile (es. data e poi id). */
export async function fetchAllRows<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data } = await page(from, from + PAGE - 1);
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < PAGE) return rows;
  }
}
