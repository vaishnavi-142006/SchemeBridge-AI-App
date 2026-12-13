import type { Tables, TablesInsert } from "@/integrations/supabase/types";
import type { Profile } from "./schemes";

export function profileFromRow(row: Tables<"profiles">): Profile {
  return {
    name: row.name,
    age: row.age,
    gender: row.gender as Profile["gender"],
    state: row.state,
    category: row.category as Profile["category"],
    annualIncome: row.annual_income,
    level: row.level as Profile["level"],
    marksPercent: row.marks_percent,
    disability: row.disability,
    minority: row.minority,
  };
}

export function profileToRow(userId: string, profile: Profile): TablesInsert<"profiles"> {
  return {
    id: userId,
    name: profile.name,
    age: profile.age,
    gender: profile.gender,
    state: profile.state,
    category: profile.category,
    annual_income: profile.annualIncome,
    level: profile.level,
    marks_percent: profile.marksPercent,
    disability: profile.disability,
    minority: profile.minority,
    updated_at: new Date().toISOString(),
  };
}

export function documentsFromRows(
  rows: Pick<Tables<"scheme_documents">, "scheme_id" | "document_name">[],
): Record<string, string[]> {
  const documents: Record<string, string[]> = {};
  for (const row of rows) {
    documents[row.scheme_id] = [...(documents[row.scheme_id] ?? []), row.document_name];
  }
  return documents;
}
