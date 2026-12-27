import { ArrowDown, ArrowRight, Camera, CheckCircle2, CloudSun, FileText, History, Leaf, ScanLine, Sprout, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BackendStatus } from "@/components/BackendStatus";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ThemeToggle } from "@/components/ThemeToggle";

export function HomeHero() {
  const { t } = useTranslation();
  const links = [
    { href: "#scan", icon: ScanLine, label: t("upgrade.navScan") },
    { href: "#history", icon: History, label: t("upgrade.navHistory") },
    { href: "#crops", icon: Sprout, label: t("notebook.myCrops") },
    { href: "#market", icon: TrendingUp, label: t("upgrade.navMarket") },
    { href: "#weather", icon: CloudSun, label: t("upgrade.navWeather") },
    { href: "#store", icon: Sprout, label: t("upgrade.navStore") },
  ];
  return (
    <>
      <a href="#scan" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:bg-card focus:p-3">
        {t("upgrade.navScan")}
      </a>
      <header className="wv-header sticky top-0 z-50 border-b bg-card/95 backdrop-blur-md">
        <div className="wv-wrap flex min-h-[72px] items-center justify-between gap-3">
          <a href="#top" className="flex shrink-0 items-center gap-2.5 rounded-lg" aria-label="Weed Vision AI">
            <span className="wv-brand-mark"><Leaf className="h-6 w-6" strokeWidth={2.2} /></span>
            <span className="text-lg font-extrabold tracking-tight leading-none">Weed<span className="text-primary">Vision</span><span className="ml-1 text-xs font-semibold text-muted-foreground">AI</span></span>
          </a>
          <nav aria-label={t("upgrade.navigation")} className="hidden xl:flex items-center gap-2">
            {links.map(({ href, icon: Icon, label }) => (
              <a key={href} href={href} className="wv-nav-link"><Icon className="h-4 w-4" />{label}</a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <LanguageSelector />
          </div>
        </div>
        <nav aria-label={t("upgrade.navigation")} className="wv-wrap xl:hidden overflow-x-auto flex gap-2 pb-2.5 whitespace-nowrap">
          {links.map(({ href, icon: Icon, label }) => (
            <a key={href} href={href} className="wv-nav-link shrink-0"><Icon className="h-4 w-4" />{label}</a>
          ))}
        </nav>
      </header>
      <section id="top" className="wv-wrap wv-hero grid lg:grid-cols-[1.02fr_.98fr] gap-8 lg:gap-12 items-center py-10 md:py-14">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="inline-flex items-center gap-2 font-semibold text-xs text-primary uppercase tracking-wider"><Sprout className="h-4 w-4" />{t("upgrade.kicker")}</span>
            <BackendStatus />
          </div>
          <h1 className="wv-hero-title text-foreground"><span className="block">{t("upgrade.heroTitle")}</span><span className="block text-primary">{t("upgrade.heroAccent")}</span></h1>
          <p className="mt-4 max-w-xl text-base md:text-lg leading-relaxed text-muted-foreground">{t("upgrade.heroDescription")}</p>
          <div className="flex flex-wrap gap-3 mt-7">
            <a className="wv-primary-action" href="#scan"><Camera className="h-5 w-5"/>{t("upgrade.startScan")}<ArrowRight className="h-4 w-4"/></a>
            <a className="wv-secondary-action" href="#market">{t("upgrade.marketWeatherAction")}<ArrowDown className="h-4 w-4"/></a>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 mt-7 text-sm text-muted-foreground">
            {["upgrade.featureModel", "upgrade.featureLanguage", "upgrade.featureHistory"].map(key => <span key={key} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-primary"/>{t(key)}</span>)}
            <a className="inline-flex items-center gap-1.5 text-primary underline-offset-4 hover:underline font-medium" href="#scan"><FileText className="h-4 w-4"/>{t("upgrade.reportFeature")}</a>
          </div>
        </div>
        <figure className="wv-hero-visual relative overflow-hidden rounded-[28px] min-h-[260px] sm:min-h-[340px] lg:min-h-[390px]">
          <img src="/field-hero.webp" alt={t("upgrade.fieldImageAlt")} className="absolute inset-0 h-full w-full object-cover" width="1080" height="720" fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
          <figcaption className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 text-white">
            <div className="flex items-center gap-2 text-sm font-medium"><ScanLine className="h-5 w-5"/>{t("upgrade.heroImageCaption")}</div>
            <p className="mt-1 text-xs text-white/80">{t("upgrade.illustrativePhoto")}</p>
          </figcaption>
        </figure>
      </section>
    </>
  );
}

export function ScanGuide() {
  const { t } = useTranslation();
  return (
    <aside className="wv-panel p-5 sm:p-7 space-y-5">
      <h3 className="font-bold text-lg">{t("upgrade.guideTitle")}</h3>
      <div className="space-y-5">
        {[
          { icon: Camera, title: "upgrade.stepOne", description: "upgrade.stepOneDescription" },
          { icon: ScanLine, title: "upgrade.stepTwo", description: "upgrade.stepTwoDescription" },
          { icon: CheckCircle2, title: "upgrade.stepThree", description: "upgrade.stepThreeDescription" },
        ].map(({ icon: Icon, title, description }) => (
          <div className="flex gap-3" key={title}><div className="wv-icon-tile shrink-0"><Icon className="w-5 h-5" /></div><div><h4 className="font-semibold text-sm">{t(title)}</h4><p className="text-sm mt-1 text-muted-foreground leading-relaxed">{t(description)}</p></div></div>
        ))}
      </div>
      <p className="text-xs p-3 rounded-xl bg-secondary text-muted-foreground leading-relaxed">{t("upgrade.modelCaution")}</p>
    </aside>
  );
}
