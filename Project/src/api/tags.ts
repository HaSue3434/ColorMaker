import { supabase } from "../utils/supabase";
import type { TagOption } from "../constants/tagOption";

interface TagRow {
  id: string | number;
  name: string;
  kind: "category" | "color";
  color: string | null;
}

/** DB tags 테이블 → { category, color } */
export async function fetchTags(): Promise<{ category: TagOption[]; color: TagOption[] }> {
  const { data, error } = await supabase
    .from("tags")
    .select("id, name, kind, color")
    .order("name", { ascending: true })
    .returns<TagRow[]>();
  if (error) throw new Error(error.message);

  const toOption = (r: TagRow): TagOption => ({
    id: String(r.id),
    label: r.name,
    ...(r.color ? { color: r.color } : {}),
  });

  const rows = data ?? [];
  return {
    category: rows.filter((r) => r.kind === "category").map(toOption),
    color: rows.filter((r) => r.kind === "color").map(toOption),
  };
}