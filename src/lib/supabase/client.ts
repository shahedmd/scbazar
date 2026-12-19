"use client";

import {
  createClient as createSupabaseClient,
  type SupabaseClient,
} from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

let browserClient: SupabaseClient | undefined;

export function createClient(): SupabaseClient {
  if (!browserClient) {
    const { supabaseUrl, publishableKey } = getSupabaseConfig();
    browserClient = createSupabaseClient(supabaseUrl, publishableKey);
  }

  return browserClient;
}
