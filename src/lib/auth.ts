import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

// Tracks the signed-in GitHub session and whether that account is an approved admin.
export function useAdminSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function resolve(next: Session | null) {
      if (!active) return;
      setSession(next);
      if (!next) {
        setIsAdmin(false);
        setReady(true);
        return;
      }
      const { data, error } = await supabase.rpc("is_admin");
      if (!active) return;
      setIsAdmin(!error && data === true);
      setReady(true);
    }

    supabase.auth.getSession().then(({ data }) => resolve(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      resolve(next);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return { session, isAdmin, ready };
}

export function signInWithGitHub() {
  return supabase.auth.signInWithOAuth({
    provider: "github",
    options: { redirectTo: `${window.location.origin}/admin` },
  });
}

export function signOut() {
  return supabase.auth.signOut();
}
