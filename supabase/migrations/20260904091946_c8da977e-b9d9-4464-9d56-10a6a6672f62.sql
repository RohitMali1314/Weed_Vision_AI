CREATE OR REPLACE FUNCTION public.request_device_id()
RETURNS text
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT NULLIF(current_setting('request.headers', true)::jsonb ->> 'x-device-id', '')
$$;

-- farm_records: replace open policies with device-scoped ones
DROP POLICY IF EXISTS "Anyone can delete farm records" ON public.farm_records;
DROP POLICY IF EXISTS "Anyone can insert farm records" ON public.farm_records;
DROP POLICY IF EXISTS "Anyone can read farm records" ON public.farm_records;
DROP POLICY IF EXISTS "Anyone can update farm records" ON public.farm_records;

CREATE POLICY "Devices can read own farm records" ON public.farm_records
  FOR SELECT TO anon, authenticated
  USING (device_id = public.request_device_id());

CREATE POLICY "Devices can insert own farm records" ON public.farm_records
  FOR INSERT TO anon, authenticated
  WITH CHECK (device_id = public.request_device_id());

CREATE POLICY "Devices can update own farm records" ON public.farm_records
  FOR UPDATE TO anon, authenticated
  USING (device_id = public.request_device_id())
  WITH CHECK (device_id = public.request_device_id());

CREATE POLICY "Devices can delete own farm records" ON public.farm_records
  FOR DELETE TO anon, authenticated
  USING (device_id = public.request_device_id());

-- scan_history: replace open policies with device-scoped ones
DROP POLICY IF EXISTS "Anyone can delete own scan history" ON public.scan_history;
DROP POLICY IF EXISTS "Anyone can insert scan history" ON public.scan_history;
DROP POLICY IF EXISTS "Anyone can read scan history by device" ON public.scan_history;

CREATE POLICY "Devices can read own scan history" ON public.scan_history
  FOR SELECT TO anon, authenticated
  USING (device_id = public.request_device_id());

CREATE POLICY "Devices can insert own scan history" ON public.scan_history
  FOR INSERT TO anon, authenticated
  WITH CHECK (device_id = public.request_device_id());

CREATE POLICY "Devices can delete own scan history" ON public.scan_history
  FOR DELETE TO anon, authenticated
  USING (device_id = public.request_device_id());

-- spray_schedules: replace open policies with device-scoped ones
DROP POLICY IF EXISTS "Anyone can delete spray schedules" ON public.spray_schedules;
DROP POLICY IF EXISTS "Anyone can insert spray schedules" ON public.spray_schedules;
DROP POLICY IF EXISTS "Anyone can read spray schedules" ON public.spray_schedules;
DROP POLICY IF EXISTS "Anyone can update spray schedules" ON public.spray_schedules;

CREATE POLICY "Devices can read own spray schedules" ON public.spray_schedules
  FOR SELECT TO anon, authenticated
  USING (device_id = public.request_device_id());

CREATE POLICY "Devices can insert own spray schedules" ON public.spray_schedules
  FOR INSERT TO anon, authenticated
  WITH CHECK (device_id = public.request_device_id());

CREATE POLICY "Devices can update own spray schedules" ON public.spray_schedules
  FOR UPDATE TO anon, authenticated
  USING (device_id = public.request_device_id())
  WITH CHECK (device_id = public.request_device_id());

CREATE POLICY "Devices can delete own spray schedules" ON public.spray_schedules
  FOR DELETE TO anon, authenticated
  USING (device_id = public.request_device_id());