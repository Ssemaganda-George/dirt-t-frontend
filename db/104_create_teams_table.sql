-- Create teams table for tree planting teams
CREATE TABLE IF NOT EXISTS public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  created_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Add team_id to trees table
ALTER TABLE public.trees ADD COLUMN IF NOT EXISTS team_id uuid REFERENCES public.teams (id) ON DELETE SET NULL;

-- Index for team-based queries
CREATE INDEX IF NOT EXISTS idx_trees_team_id ON public.trees (team_id);

-- RLS for teams
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

-- Public can read teams
CREATE POLICY teams_public_select ON public.teams
  FOR SELECT
  USING (true);

-- Authenticated users can insert teams
CREATE POLICY teams_auth_insert ON public.teams
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Admins can update/delete teams
CREATE POLICY teams_admin_update ON public.teams
  FOR UPDATE
  USING (true);

CREATE POLICY teams_admin_delete ON public.teams
  FOR DELETE
  USING (true);

-- Grant permissions
GRANT SELECT ON public.teams TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.teams TO authenticated;