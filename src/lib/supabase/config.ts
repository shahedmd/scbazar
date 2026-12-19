export function getSupabaseConfig() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const missingVariables: string[] = [];

  if (!supabaseUrl) {
    missingVariables.push("NEXT_PUBLIC_SUPABASE_URL");
  }

  if (!publishableKey) {
    missingVariables.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  }

  if (!supabaseUrl || !publishableKey) {
    throw new Error(
      `Missing Supabase environment variables: ${missingVariables.join(", ")}. Copy .env.example to .env.local and fill in the values.`,
    );
  }

  return { supabaseUrl, publishableKey };
}
