import { useState, FormEvent } from "react";
import { CloudSun, Droplets, Wind, Thermometer, MapPin, Search, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Place { id: number; name: string; admin1?: string; latitude: number; longitude: number; country?: string }
interface Forecast {
  current: { temperature_2m: number; relative_humidity_2m: number; wind_speed_10m: number; time: string };
  daily: { time: string[]; temperature_2m_max: (number | null)[]; temperature_2m_min: (number | null)[]; precipitation_probability_max: (number | null)[] };
}
const labelFor = (p: Place) => [p.name, p.admin1, p.country].filter(Boolean).join(", ");
const valueOrDash = (n: number | null | undefined, suffix: string) => Number.isFinite(n) ? `${Math.round(n!)}${suffix}` : "—";

export function FarmWeather() {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [place, setPlace] = useState<Place | null>(null);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<"empty" | "error" | null>(null);

  async function search(e: FormEvent) {
    e.preventDefault();
    if (query.trim().length < 2 || busy) return;
    setBusy(true); setMessage(null); setPlaces([]);
    try {
      const params = new URLSearchParams({ name: query.trim(), count: "5", language: i18n.language.split("-")[0], countryCode: "IN" });
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw new Error("Weather location search failed");
      const data = await res.json();
      const found: Place[] = (Array.isArray(data.results) ? data.results : []).filter((p: Place) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
      setPlaces(found);
      if (!found.length) setMessage("empty");
    } catch { setMessage("error"); }
    finally { setBusy(false); }
  }

  async function loadForecast(selected: Place) {
    setBusy(true); setMessage(null); setForecast(null); setPlace(null);
    try {
      const params = new URLSearchParams({
        latitude: String(selected.latitude), longitude: String(selected.longitude),
        current: "temperature_2m,relative_humidity_2m,wind_speed_10m",
        daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
        timezone: "auto", forecast_days: "3"
      });
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw new Error("Forecast request failed");
      const data: Forecast = await res.json();
      if (!data.current || !Array.isArray(data.daily?.time)) throw new Error("Invalid forecast");
      setPlace(selected); setForecast(data); setPlaces([]);
    } catch { setMessage("error"); }
    finally { setBusy(false); }
  }

  return (
    <section id="weather" className="wv-panel p-5 md:p-7 scroll-mt-36">
      <div className="flex items-center gap-3"><span className="wv-icon-tile"><CloudSun className="w-6 h-6"/></span><div><h3 className="text-xl font-bold">{t("upgrade.weatherTitle")}</h3><p className="text-sm text-muted-foreground">{t("upgrade.weatherDescription")}</p></div></div>
      <form className="mt-5 flex flex-wrap gap-2" onSubmit={search}>
        <Input className="flex-1 min-w-32" aria-label={t("upgrade.cityPlaceholder")} placeholder={t("upgrade.cityPlaceholder")} value={query} onChange={e => setQuery(e.target.value)} maxLength={80}/>
        <Button type="submit" disabled={query.trim().length < 2 || busy}>{busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Search className="w-4 h-4 mr-2"/>}{t("upgrade.search")}</Button>
      </form>
      {message && <p role="status" className="mt-3 text-sm text-muted-foreground">{t(message === "empty" ? "upgrade.weatherEmpty" : "upgrade.weatherError")}</p>}
      {places.length > 0 && <ul className="mt-3 space-y-1">{places.map(p => <li key={p.id}><button type="button" disabled={busy} onClick={() => loadForecast(p)} className="flex w-full text-left items-center gap-2 p-3 rounded-lg hover:bg-secondary border text-sm"><MapPin className="h-4 w-4 shrink-0 text-primary"/>{labelFor(p)}</button></li>)}</ul>}
      {forecast && place && <div aria-live="polite" className="mt-5 space-y-4">
        <div className="flex gap-2 items-center text-sm font-semibold"><MapPin className="w-4 h-4 text-primary"/>{labelFor(place)}<span className="ml-auto text-xs text-muted-foreground">{forecast.current.time.replace("T", " ")}</span></div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: Thermometer, label: "upgrade.temperature", value: valueOrDash(forecast.current.temperature_2m, "°C") },
            { icon: Droplets, label: "upgrade.humidity", value: valueOrDash(forecast.current.relative_humidity_2m, "%") },
            { icon: Wind, label: "upgrade.wind", value: valueOrDash(forecast.current.wind_speed_10m, " km/h") },
          ].map(({ icon: Icon, label, value }) => <div key={label} className="rounded-xl bg-secondary/70 p-3 min-w-0"><Icon className="h-5 w-5 text-primary mb-2"/><div className="font-bold break-words">{value}</div><p className="text-xs text-muted-foreground">{t(label)}</p></div>)}
        </div>
        <div className="border rounded-xl divide-y">{forecast.daily.time.map((day, i) => <div key={day} className="flex flex-wrap gap-2 items-center justify-between p-3 text-sm">
          <span>{new Date(day + "T12:00:00").toLocaleDateString(i18n.language, { weekday: "short", day: "numeric", month: "short" })}</span>
          <span>{valueOrDash(forecast.daily.temperature_2m_min[i], "°")} / {valueOrDash(forecast.daily.temperature_2m_max[i], "°")}</span>
          <span className="text-muted-foreground">{t("upgrade.rain")}: {valueOrDash(forecast.daily.precipitation_probability_max[i], "%")}</span>
        </div>)}</div>
      </div>}
      <p className="mt-4 text-xs text-muted-foreground">{t("upgrade.weatherSource")} <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline">Open-Meteo</a>. {t("upgrade.weatherCaution")}</p>
    </section>
  );
}
