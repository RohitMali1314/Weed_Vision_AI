CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.device_signing_config (
  id integer PRIMARY KEY DEFAULT 1,
  secret text NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.device_signing_config TO service_role;
ALTER TABLE public.device_signing_config ENABLE ROW LEVEL SECURITY;
INSERT INTO public.device_signing_config (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.request_device_id()
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  headers json;
  dev_id text;
  sig text;
  secret text;
BEGIN
  BEGIN
    headers := current_setting('request.headers', true)::json;
  EXCEPTION WHEN OTHERS THEN
    RETURN NULL;
  END;
  dev_id := headers ->> 'x-device-id';
  sig := headers ->> 'x-device-signature';
  IF dev_id IS NULL OR sig IS NULL THEN
    RETURN NULL;
  END IF;
  SELECT dsc.secret INTO secret FROM public.device_signing_config dsc WHERE dsc.id = 1;
  IF secret IS NULL THEN
    RETURN NULL;
  END IF;
  IF encode(hmac(dev_id, secret, 'sha256'), 'hex') = sig THEN
    RETURN dev_id;
  END IF;
  RETURN NULL;
END;
$$;