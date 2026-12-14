CREATE TABLE public.learner_progress (
  user_id uuid PRIMARY KEY,
  xp integer NOT NULL DEFAULT 0,
  streak integer NOT NULL DEFAULT 0,
  last_played text NOT NULL DEFAULT '',
  stars jsonb NOT NULL DEFAULT '{}'::jsonb,
  name text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.learner_progress TO authenticated;
ALTER TABLE public.learner_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own progress read" ON public.learner_progress FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "own progress insert" ON public.learner_progress FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "own progress update" ON public.learner_progress FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));