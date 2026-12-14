import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { getProgress, mergeProgress, setProgress, subscribeProgress } from "@/lib/progress";

async function push(userId: string) {
  const p = getProgress();
  await supabase.from("learner_progress").upsert({
    user_id: userId, xp: p.xp, streak: p.streak, last_played: p.last, stars: p.stars, name: p.name ?? null, updated_at: new Date().toISOString(),
  });
}

/** Signs learners in with Google and keeps their progress in their account. */
export function AccountButton() {
  const [email, setEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setUserId(data.session?.user.id ?? null); setEmail(data.session?.user.email ?? null); });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setUserId(session?.user.id ?? null); setEmail(session?.user.email ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    (async () => {
      const { data } = await supabase.from("learner_progress").select("xp, streak, last_played, stars, name").eq("user_id", userId).maybeSingle();
      if (!alive) return;
      if (data) setProgress((p) => mergeProgress(p, { xp: data.xp, streak: data.streak, last: data.last_played, stars: (data.stars ?? {}) as Record<string, number>, name: data.name }));
      await push(userId);
    })();
    const unsub = subscribeProgress(() => { clearTimeout(timer); timer = setTimeout(() => { void push(userId); }, 800); });
    return () => { alive = false; clearTimeout(timer); unsub(); };
  }, [userId]);

  if (userId)
    return (
      <button type="button" className="btn3d ghost shrink-0 text-sm" style={{ padding: "8px 12px" }} title={email ?? ""}
        onClick={() => { void supabase.auth.signOut(); }}>
        ☁️ Synced · Sign out
      </button>
    );
  return (
    <button type="button" className="btn3d shrink-0 text-sm" style={{ padding: "8px 12px" }}
      onClick={() => { void lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin }); }}>
      Sign in to save progress
    </button>
  );
}
