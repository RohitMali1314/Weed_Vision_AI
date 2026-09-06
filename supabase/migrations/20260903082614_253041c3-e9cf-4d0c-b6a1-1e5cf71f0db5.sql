CREATE TABLE public.farm_records (
  id uuid primary key default gen_random_uuid(),
  device_id text not null,
  crop_name text not null,
  record_type text not null default 'expense',
  category text not null,
  amount numeric not null default 0,
  note text,
  record_date date not null default current_date,
  created_at timestamptz not null default now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.farm_records TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.farm_records TO authenticated;
GRANT ALL ON public.farm_records TO service_role;
ALTER TABLE public.farm_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read farm records" ON public.farm_records FOR SELECT USING (true);
CREATE POLICY "Anyone can insert farm records" ON public.farm_records FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update farm records" ON public.farm_records FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete farm records" ON public.farm_records FOR DELETE USING (true);

CREATE TABLE public.market_prices (
  id uuid primary key default gen_random_uuid(),
  crop_name text not null,
  crop_name_hi text,
  crop_name_mr text,
  market text not null,
  state text not null default 'Maharashtra',
  min_price numeric not null,
  max_price numeric not null,
  modal_price numeric not null,
  unit text not null default 'quintal',
  price_date date not null default current_date,
  created_at timestamptz not null default now()
);
GRANT SELECT ON public.market_prices TO anon;
GRANT SELECT ON public.market_prices TO authenticated;
GRANT ALL ON public.market_prices TO service_role;
ALTER TABLE public.market_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read market prices" ON public.market_prices FOR SELECT USING (true);

CREATE INDEX idx_farm_records_device ON public.farm_records(device_id);
CREATE INDEX idx_market_prices_date ON public.market_prices(price_date desc);