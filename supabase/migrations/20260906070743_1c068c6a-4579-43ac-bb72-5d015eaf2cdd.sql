CREATE OR REPLACE FUNCTION public.request_device_id()
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, extensions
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
  IF encode(extensions.hmac(convert_to(dev_id, 'UTF8'), convert_to(secret, 'UTF8'), 'sha256'), 'hex') = sig THEN
    RETURN dev_id;
  END IF;
  RETURN NULL;
END;
$$;