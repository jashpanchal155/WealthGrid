-- Allow existing FD modes ('independent', 'laddering'), 'sip', 'loan', and 'fd' in public.saved_plans.

ALTER TABLE public.saved_plans
  DROP CONSTRAINT IF EXISTS saved_plans_mode_check;

ALTER TABLE public.saved_plans
  ADD CONSTRAINT saved_plans_mode_check
  CHECK (mode IN ('independent', 'laddering', 'sip', 'loan', 'fd'));
