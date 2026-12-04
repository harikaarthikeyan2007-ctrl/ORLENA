-- =============================================================================
-- ORLENA Phase 2: Additive Individual Personal Finance Schema
-- =============================================================================
-- Safe, additive migration:
--   - Uses IF NOT EXISTS / CREATE OR REPLACE / pg_policies guards
--   - Zero DROP, TRUNCATE, or destructive statements
--   - All monetary values stored as BIGINT integer paise (1 INR = 100 paise)
--   - Liability accounts (credit_card, loan) store balance_paise as debt owed
--   - Row-Level Security (RLS) enforces strict individual ownership
--
-- Optional read-only check you can run first in Supabase SQL Editor:
--   SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
-- =============================================================================

-- 1. Profiles -----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT CHECK (full_name IS NULL OR char_length(trim(full_name)) <= 80),
  currency_code TEXT NOT NULL DEFAULT 'INR' CHECK (currency_code = 'INR'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2. Accounts -----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 60),
  institution TEXT NOT NULL CHECK (char_length(trim(institution)) BETWEEN 2 AND 60),
  type TEXT NOT NULL CHECK (
    type IN ('bank', 'upi_wallet', 'cash', 'investment', 'credit_card', 'loan')
  ),
  balance_paise BIGINT NOT NULL DEFAULT 0,
  last_four_digits TEXT CHECK (
    last_four_digits IS NULL OR last_four_digits ~ '^\d{4}$'
  ),
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_accounts_user_active
  ON public.accounts (user_id, is_archived, created_at DESC);

-- 3. Transactions -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 80),
  type TEXT NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  category TEXT NOT NULL CHECK (char_length(trim(category)) BETWEEN 2 AND 40),
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE RESTRICT,
  to_account_id UUID REFERENCES public.accounts(id) ON DELETE RESTRICT,
  occurred_on DATE NOT NULL,
  note TEXT CHECK (note IS NULL OR char_length(note) <= 240),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT chk_transactions_transfer_accounts CHECK (
    (
      type = 'transfer'
      AND to_account_id IS NOT NULL
      AND to_account_id <> account_id
    )
    OR (
      type IN ('income', 'expense')
      AND to_account_id IS NULL
    )
  )
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_date
  ON public.transactions (user_id, occurred_on DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_transactions_user_account
  ON public.transactions (user_id, account_id);

CREATE INDEX IF NOT EXISTS idx_transactions_user_type_date
  ON public.transactions (user_id, type, occurred_on DESC);

-- 4. Monthly Budgets ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (char_length(trim(category)) BETWEEN 2 AND 40),
  month TEXT NOT NULL CHECK (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  limit_paise BIGINT NOT NULL CHECK (limit_paise > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT uq_budgets_user_category_month UNIQUE (user_id, category, month)
);

CREATE INDEX IF NOT EXISTS idx_budgets_user_month
  ON public.budgets (user_id, month DESC, category);

-- 5. Savings Goals ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.savings_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 60),
  category TEXT NOT NULL CHECK (
    category IN ('emergency', 'investment', 'purchase', 'education', 'travel')
  ),
  target_paise BIGINT NOT NULL CHECK (target_paise > 0),
  saved_paise BIGINT NOT NULL DEFAULT 0 CHECK (saved_paise >= 0),
  target_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_savings_goals_user_created
  ON public.savings_goals (user_id, created_at DESC);

-- 6. Goal Contributions (Tracks progress without modifying account balances) --
CREATE TABLE IF NOT EXISTS public.goal_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_id UUID NOT NULL REFERENCES public.savings_goals(id) ON DELETE CASCADE,
  account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  contributed_on DATE NOT NULL,
  note TEXT CHECK (note IS NULL OR char_length(note) <= 240),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_goal_contributions_user_goal
  ON public.goal_contributions (user_id, goal_id, contributed_on DESC);

-- 7. Updated-At Trigger Helpers -----------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_profiles_updated_at') THEN
    CREATE TRIGGER trg_profiles_updated_at
      BEFORE UPDATE ON public.profiles
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_accounts_updated_at') THEN
    CREATE TRIGGER trg_accounts_updated_at
      BEFORE UPDATE ON public.accounts
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_transactions_updated_at') THEN
    CREATE TRIGGER trg_transactions_updated_at
      BEFORE UPDATE ON public.transactions
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_budgets_updated_at') THEN
    CREATE TRIGGER trg_budgets_updated_at
      BEFORE UPDATE ON public.budgets
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_savings_goals_updated_at') THEN
    CREATE TRIGGER trg_savings_goals_updated_at
      BEFORE UPDATE ON public.savings_goals
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END;
$$;

-- 8. Auto-Create Profile on Auth Signup ---------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (
    NEW.id,
    NULLIF(trim(COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')), '')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created') THEN
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  END IF;
END;
$$;

-- 9. Row-Level Security (Strict Individual Ownership) -------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_contributions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  -- Profiles
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_select_own') THEN
    CREATE POLICY profiles_select_own ON public.profiles
      FOR SELECT TO authenticated
      USING ((SELECT auth.uid()) = id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_insert_own') THEN
    CREATE POLICY profiles_insert_own ON public.profiles
      FOR INSERT TO authenticated
      WITH CHECK ((SELECT auth.uid()) = id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_update_own') THEN
    CREATE POLICY profiles_update_own ON public.profiles
      FOR UPDATE TO authenticated
      USING ((SELECT auth.uid()) = id)
      WITH CHECK ((SELECT auth.uid()) = id);
  END IF;

  -- Accounts
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'accounts' AND policyname = 'accounts_select_own') THEN
    CREATE POLICY accounts_select_own ON public.accounts
      FOR SELECT TO authenticated
      USING ((SELECT auth.uid()) = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'accounts' AND policyname = 'accounts_insert_own') THEN
    CREATE POLICY accounts_insert_own ON public.accounts
      FOR INSERT TO authenticated
      WITH CHECK ((SELECT auth.uid()) = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'accounts' AND policyname = 'accounts_update_own') THEN
    CREATE POLICY accounts_update_own ON public.accounts
      FOR UPDATE TO authenticated
      USING ((SELECT auth.uid()) = user_id)
      WITH CHECK ((SELECT auth.uid()) = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'accounts' AND policyname = 'accounts_delete_own') THEN
    CREATE POLICY accounts_delete_own ON public.accounts
      FOR DELETE TO authenticated
      USING ((SELECT auth.uid()) = user_id);
  END IF;

  -- Transactions (direct table writes disabled; use atomic RPCs)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'transactions' AND policyname = 'transactions_select_own') THEN
    CREATE POLICY transactions_select_own ON public.transactions
      FOR SELECT TO authenticated
      USING ((SELECT auth.uid()) = user_id);
  END IF;

  -- Budgets
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'budgets' AND policyname = 'budgets_select_own') THEN
    CREATE POLICY budgets_select_own ON public.budgets
      FOR SELECT TO authenticated
      USING ((SELECT auth.uid()) = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'budgets' AND policyname = 'budgets_insert_own') THEN
    CREATE POLICY budgets_insert_own ON public.budgets
      FOR INSERT TO authenticated
      WITH CHECK ((SELECT auth.uid()) = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'budgets' AND policyname = 'budgets_update_own') THEN
    CREATE POLICY budgets_update_own ON public.budgets
      FOR UPDATE TO authenticated
      USING ((SELECT auth.uid()) = user_id)
      WITH CHECK ((SELECT auth.uid()) = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'budgets' AND policyname = 'budgets_delete_own') THEN
    CREATE POLICY budgets_delete_own ON public.budgets
      FOR DELETE TO authenticated
      USING ((SELECT auth.uid()) = user_id);
  END IF;

  -- Savings Goals
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'savings_goals' AND policyname = 'savings_goals_select_own') THEN
    CREATE POLICY savings_goals_select_own ON public.savings_goals
      FOR SELECT TO authenticated
      USING ((SELECT auth.uid()) = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'savings_goals' AND policyname = 'savings_goals_insert_own') THEN
    CREATE POLICY savings_goals_insert_own ON public.savings_goals
      FOR INSERT TO authenticated
      WITH CHECK ((SELECT auth.uid()) = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'savings_goals' AND policyname = 'savings_goals_update_own') THEN
    CREATE POLICY savings_goals_update_own ON public.savings_goals
      FOR UPDATE TO authenticated
      USING ((SELECT auth.uid()) = user_id)
      WITH CHECK ((SELECT auth.uid()) = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'savings_goals' AND policyname = 'savings_goals_delete_own') THEN
    CREATE POLICY savings_goals_delete_own ON public.savings_goals
      FOR DELETE TO authenticated
      USING ((SELECT auth.uid()) = user_id);
  END IF;

  -- Goal Contributions (direct table writes disabled; use atomic RPCs)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'goal_contributions' AND policyname = 'goal_contributions_select_own') THEN
    CREATE POLICY goal_contributions_select_own ON public.goal_contributions
      FOR SELECT TO authenticated
      USING ((SELECT auth.uid()) = user_id);
  END IF;
END;
$$;

-- 9b. Column & Table Privilege Hardening --------------------------------------
-- Prevent direct API mutations to transactions, goal_contributions,
-- accounts.balance_paise, and savings_goals.saved_paise outside atomic RPCs.
REVOKE ALL ON public.transactions FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.transactions TO authenticated;

REVOKE ALL ON public.goal_contributions FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.goal_contributions TO authenticated;

REVOKE ALL ON public.accounts FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.accounts TO authenticated;
GRANT UPDATE (name, institution, type, last_four_digits, is_archived)
  ON public.accounts TO authenticated;

REVOKE ALL ON public.savings_goals FROM PUBLIC, anon, authenticated;
GRANT SELECT, DELETE ON public.savings_goals TO authenticated;
GRANT INSERT (user_id, name, category, target_paise, target_date)
  ON public.savings_goals TO authenticated;
GRANT UPDATE (name, category, target_paise, target_date)
  ON public.savings_goals TO authenticated;

REVOKE ALL ON TABLE public.budgets FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.budgets TO authenticated;

-- 10. Atomic Ledger & Goal RPC Functions (SECURITY DEFINER + auth.uid() checks)
CREATE OR REPLACE FUNCTION public.compute_account_balance_delta(
  p_account_type TEXT,
  p_tx_type TEXT,
  p_role TEXT,
  p_amount_paise BIGINT
)
RETURNS BIGINT
LANGUAGE plpgsql
IMMUTABLE
SET search_path = ''
AS $$
DECLARE
  v_is_liability BOOLEAN;
BEGIN
  IF p_amount_paise <= 0 THEN
    RAISE EXCEPTION 'Amount must be greater than zero';
  END IF;

  v_is_liability := p_account_type IN ('credit_card', 'loan');

  IF p_tx_type = 'income' AND p_role = 'source' THEN
    RETURN CASE WHEN v_is_liability THEN -p_amount_paise ELSE p_amount_paise END;
  ELSIF p_tx_type = 'expense' AND p_role = 'source' THEN
    RETURN CASE WHEN v_is_liability THEN p_amount_paise ELSE -p_amount_paise END;
  ELSIF p_tx_type = 'transfer' AND p_role = 'source' THEN
    RETURN CASE WHEN v_is_liability THEN p_amount_paise ELSE -p_amount_paise END;
  ELSIF p_tx_type = 'transfer' AND p_role = 'destination' THEN
    RETURN CASE WHEN v_is_liability THEN -p_amount_paise ELSE p_amount_paise END;
  ELSE
    RAISE EXCEPTION 'Invalid transaction delta parameters (%, %)', p_tx_type, p_role;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_transaction_and_update_balances(
  p_title TEXT,
  p_type TEXT,
  p_amount_paise BIGINT,
  p_category TEXT,
  p_account_id UUID,
  p_occurred_on DATE,
  p_to_account_id UUID DEFAULT NULL,
  p_note TEXT DEFAULT NULL
)
RETURNS public.transactions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_source public.accounts%ROWTYPE;
  v_dest public.accounts%ROWTYPE;
  v_row RECORD;
  v_inserted public.transactions%ROWTYPE;
  v_source_delta BIGINT;
  v_dest_delta BIGINT;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_amount_paise IS NULL OR p_amount_paise <= 0 THEN
    RAISE EXCEPTION 'Amount must be greater than zero paise';
  END IF;

  IF p_type = 'transfer' THEN
    IF p_to_account_id IS NULL OR p_to_account_id = p_account_id THEN
      RAISE EXCEPTION 'Transfers require two distinct accounts';
    END IF;
  ELSIF p_type IN ('income', 'expense') THEN
    IF p_to_account_id IS NOT NULL THEN
      RAISE EXCEPTION 'Destination account is only allowed on transfers';
    END IF;
  ELSE
    RAISE EXCEPTION 'Unsupported transaction type: %', p_type;
  END IF;

  -- Lock involved account rows in deterministic UUID order to prevent deadlocks
  FOR v_row IN
    SELECT *
    FROM public.accounts
    WHERE user_id = v_user_id
      AND is_archived = false
      AND id IN (p_account_id, COALESCE(p_to_account_id, p_account_id))
    ORDER BY id
    FOR UPDATE
  LOOP
    IF v_row.id = p_account_id THEN
      v_source := v_row;
    END IF;
    IF p_to_account_id IS NOT NULL AND v_row.id = p_to_account_id THEN
      v_dest := v_row;
    END IF;
  END LOOP;

  IF v_source.id IS NULL THEN
    RAISE EXCEPTION 'Source account not found or inaccessible';
  END IF;

  IF p_type = 'transfer' AND v_dest.id IS NULL THEN
    RAISE EXCEPTION 'Destination account not found or inaccessible';
  END IF;

  v_source_delta := public.compute_account_balance_delta(
    v_source.type,
    p_type,
    'source',
    p_amount_paise
  );

  UPDATE public.accounts
  SET balance_paise = balance_paise + v_source_delta
  WHERE id = v_source.id AND user_id = v_user_id;

  IF p_type = 'transfer' THEN
    v_dest_delta := public.compute_account_balance_delta(
      v_dest.type,
      p_type,
      'destination',
      p_amount_paise
    );

    UPDATE public.accounts
    SET balance_paise = balance_paise + v_dest_delta
    WHERE id = v_dest.id AND user_id = v_user_id;
  END IF;

  INSERT INTO public.transactions (
    user_id,
    title,
    type,
    amount_paise,
    category,
    account_id,
    to_account_id,
    occurred_on,
    note
  )
  VALUES (
    v_user_id,
    trim(p_title),
    p_type,
    p_amount_paise,
    trim(p_category),
    p_account_id,
    p_to_account_id,
    p_occurred_on,
    NULLIF(trim(COALESCE(p_note, '')), '')
  )
  RETURNING * INTO v_inserted;

  RETURN v_inserted;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_transaction_and_revert_balances(
  p_transaction_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_tx public.transactions%ROWTYPE;
  v_source public.accounts%ROWTYPE;
  v_dest public.accounts%ROWTYPE;
  v_row RECORD;
  v_source_delta BIGINT;
  v_dest_delta BIGINT;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_tx
  FROM public.transactions
  WHERE id = p_transaction_id AND user_id = v_user_id
  FOR UPDATE;

  IF v_tx.id IS NULL THEN
    RAISE EXCEPTION 'Transaction not found';
  END IF;

  FOR v_row IN
    SELECT *
    FROM public.accounts
    WHERE user_id = v_user_id
      AND id IN (v_tx.account_id, COALESCE(v_tx.to_account_id, v_tx.account_id))
    ORDER BY id
    FOR UPDATE
  LOOP
    IF v_row.id = v_tx.account_id THEN
      v_source := v_row;
    END IF;
    IF v_tx.to_account_id IS NOT NULL AND v_row.id = v_tx.to_account_id THEN
      v_dest := v_row;
    END IF;
  END LOOP;

  IF v_source.id IS NOT NULL THEN
    v_source_delta := public.compute_account_balance_delta(
      v_source.type,
      v_tx.type,
      'source',
      v_tx.amount_paise
    );

    UPDATE public.accounts
    SET balance_paise = balance_paise - v_source_delta
    WHERE id = v_source.id AND user_id = v_user_id;
  END IF;

  IF v_tx.type = 'transfer' AND v_dest.id IS NOT NULL THEN
    v_dest_delta := public.compute_account_balance_delta(
      v_dest.type,
      v_tx.type,
      'destination',
      v_tx.amount_paise
    );

    UPDATE public.accounts
    SET balance_paise = balance_paise - v_dest_delta
    WHERE id = v_dest.id AND user_id = v_user_id;
  END IF;

  DELETE FROM public.transactions
  WHERE id = v_tx.id AND user_id = v_user_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.record_goal_contribution(
  p_goal_id UUID,
  p_amount_paise BIGINT,
  p_contributed_on DATE,
  p_account_id UUID DEFAULT NULL,
  p_note TEXT DEFAULT NULL
)
RETURNS public.goal_contributions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_goal public.savings_goals%ROWTYPE;
  v_inserted public.goal_contributions%ROWTYPE;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_amount_paise IS NULL OR p_amount_paise <= 0 THEN
    RAISE EXCEPTION 'Contribution must be greater than zero paise';
  END IF;

  SELECT * INTO v_goal
  FROM public.savings_goals
  WHERE id = p_goal_id AND user_id = v_user_id
  FOR UPDATE;

  IF v_goal.id IS NULL THEN
    RAISE EXCEPTION 'Savings goal not found';
  END IF;

  IF p_account_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.accounts
      WHERE id = p_account_id AND user_id = v_user_id
    ) THEN
      RAISE EXCEPTION 'Referenced account not found';
    END IF;
  END IF;

  -- Tracks progress toward the goal without modifying account balances
  INSERT INTO public.goal_contributions (
    user_id,
    goal_id,
    account_id,
    amount_paise,
    contributed_on,
    note
  )
  VALUES (
    v_user_id,
    p_goal_id,
    p_account_id,
    p_amount_paise,
    p_contributed_on,
    NULLIF(trim(COALESCE(p_note, '')), '')
  )
  RETURNING * INTO v_inserted;

  UPDATE public.savings_goals
  SET saved_paise = saved_paise + p_amount_paise
  WHERE id = p_goal_id AND user_id = v_user_id;

  RETURN v_inserted;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_goal_contribution(
  p_contribution_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_contrib public.goal_contributions%ROWTYPE;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_contrib
  FROM public.goal_contributions
  WHERE id = p_contribution_id AND user_id = v_user_id
  FOR UPDATE;

  IF v_contrib.id IS NULL THEN
    RAISE EXCEPTION 'Contribution not found';
  END IF;

  UPDATE public.savings_goals
  SET saved_paise = GREATEST(0, saved_paise - v_contrib.amount_paise)
  WHERE id = v_contrib.goal_id AND user_id = v_user_id;

  DELETE FROM public.goal_contributions
  WHERE id = v_contrib.id AND user_id = v_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.compute_account_balance_delta(TEXT, TEXT, TEXT, BIGINT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_transaction_and_update_balances(TEXT, TEXT, BIGINT, TEXT, UUID, DATE, UUID, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.delete_transaction_and_revert_balances(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.record_goal_contribution(UUID, BIGINT, DATE, UUID, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.delete_goal_contribution(UUID) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.compute_account_balance_delta(TEXT, TEXT, TEXT, BIGINT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_transaction_and_update_balances(TEXT, TEXT, BIGINT, TEXT, UUID, DATE, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_transaction_and_revert_balances(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_goal_contribution(UUID, BIGINT, DATE, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_goal_contribution(UUID) TO authenticated;
