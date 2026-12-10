"use client";

import {
  AlertTriangle,
  BadgeIndianRupee,
  Bike,
  ExternalLink,
  Flame,
  Lightbulb,
  Sun,
  Tractor,
} from "lucide-react";
import { useState } from "react";

import { CreditedImage, YouTube } from "@/components/media";
import PageIntro, { Card } from "@/components/page-intro";
import { inp } from "@/lib/api";
import { IMAGES, VIDEOS, type Img } from "@/lib/media";

const REVIEWED = "December 2026";

type Category = "Solar" | "Electric vehicles" | "Efficiency" | "Clean cooking";

const PROGRAMS: {
  name: string;
  by: string;
  category: Category;
  icon: typeof Sun;
  who: string;
  benefit: string;
  climate: string;
  url: string;
  image?: Img;
}[] = [
  {
    name: "PM Surya Ghar: Muft Bijli Yojana",
    by: "Ministry of New and Renewable Energy",
    category: "Solar",
    icon: Sun,
    who: "Households with their own roof and an electricity connection. Housing societies can claim for common areas.",
    benefit:
      "Central subsidy of ₹30,000/kW for the first 2 kW and ₹18,000 for the 3rd kW, capped at ₹78,000. Some states add their own top-up.",
    climate: "Each 1 kW of rooftop solar can avoid roughly 1 tonne of CO₂ a year on India's grid.",
    url: "https://pmsuryaghar.gov.in",
    image: IMAGES.rooftopSolar,
  },
  {
    name: "PM E-DRIVE",
    by: "Ministry of Heavy Industries",
    category: "Electric vehicles",
    icon: Bike,
    who: "Buyers of eligible electric two-wheelers, three-wheelers and some commercial EVs from registered makers.",
    benefit:
      "For e-2Ws: ₹2,500 per kWh of battery, up to ₹5,000 per vehicle, for vehicles priced up to ₹1.5 lakh. Taken off the price at purchase. Runs to March 2028 or until funds run out.",
    climate:
      "An e-scooter on India's grid emits roughly half the CO₂ per km of a petrol scooter, and less as the grid gets cleaner.",
    url: "https://pmedrive.heavyindustries.gov.in",
    image: IMAGES.eScooter,
  },
  {
    name: "State EV policies",
    by: "State governments",
    category: "Electric vehicles",
    icon: Bike,
    who: "EV buyers in states with an active EV policy.",
    benefit:
      "Often road-tax and registration-fee waivers, sometimes extra purchase incentives. Details vary by state.",
    climate: "Stacks with PM E-DRIVE and lowers the upfront cost of switching from petrol.",
    url: "https://e-amrit.niti.gov.in",
  },
  {
    name: "UJALA",
    by: "Energy Efficiency Services Ltd (EESL)",
    category: "Efficiency",
    icon: Lightbulb,
    who: "Any household.",
    benefit: "LED bulbs, tube lights and energy-efficient fans at reduced prices.",
    climate: "Swapping a 60 W bulb for a 9 W LED saves about 50 kg CO₂ a year at 4 hours a day.",
    url: "https://ujala.gov.in",
    image: IMAGES.ledBulb,
  },
  {
    name: "BEE Star Labels",
    by: "Bureau of Energy Efficiency",
    category: "Efficiency",
    icon: Lightbulb,
    who: "Anyone buying an AC, fridge, geyser or other labelled appliance.",
    benefit:
      "Not a cash subsidy, but a 5-star appliance can cut running costs substantially. Some DISCOMs run discounted swap schemes.",
    climate: "Air conditioners are often the biggest single electricity use in a home.",
    url: "https://beeindia.gov.in",
  },
  {
    name: "PM-KUSUM",
    by: "Ministry of New and Renewable Energy",
    category: "Solar",
    icon: Tractor,
    who: "Farmers, farmer groups and panchayats.",
    benefit:
      "Central support for standalone solar pumps and for solarising grid-connected pumps, with additional state support.",
    climate: "Replaces diesel pumps and grid power for irrigation.",
    url: "https://pmkusum.mnre.gov.in",
    image: IMAGES.solarPump,
  },
  {
    name: "Pradhan Mantri Ujjwala Yojana",
    by: "Ministry of Petroleum and Natural Gas",
    category: "Clean cooking",
    icon: Flame,
    who: "Adult women from eligible low-income households without an LPG connection.",
    benefit: "A free LPG connection, with a subsidy on refills.",
    climate: "Replaces wood, dung and kerosene, cutting indoor air pollution and black carbon.",
    url: "https://pmuy.gov.in",
  },
];

const CATEGORIES: ("All" | Category)[] = [
  "All",
  "Solar",
  "Electric vehicles",
  "Efficiency",
  "Clean cooking",
];

// PM Surya Ghar central subsidy structure for residential rooftop solar.
function suryaGharSubsidy(kw: number) {
  const first = Math.min(kw, 2) * 30000;
  const third = Math.min(Math.max(kw - 2, 0), 1) * 18000;
  return Math.min(first + third, 78000);
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });

export default function SubsidiesPage() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");
  const [kw, setKw] = useState(3);
  const [costPerKw, setCostPerKw] = useState(60000);
  const [tariff, setTariff] = useState(7);

  // MNRE rule of thumb: 1 kW generates about 4 kWh a day.
  const monthlyKwh = kw * 4 * 30;
  const subsidy = suryaGharSubsidy(kw);
  const cost = kw * costPerKw;
  const net = Math.max(cost - subsidy, 0);
  const yearlySaving = monthlyKwh * 12 * tariff;
  const payback = yearlySaving ? net / yearlySaving : 0;
  const co2Monthly = monthlyKwh * 0.71;

  const shown = PROGRAMS.filter((p) => filter === "All" || p.category === filter);

  return (
    <main className="min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(5,150,105,0.10),transparent_55%)]" />
      <div className="mx-auto max-w-6xl space-y-10 px-5 py-8 sm:px-8 sm:py-12">
        <PageIntro
          icon={BadgeIndianRupee}
          eyebrow="Subsidies and incentives"
          title="Get help paying for cleaner choices"
        >
          Government schemes in India that make rooftop solar, electric vehicles, efficient
          appliances and clean cooking cheaper, and what each one does for your footprint.
        </PageIntro>

        <div
          role="note"
          className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-sm leading-6"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-500" />
          <p>
            Scheme rules, amounts and deadlines change often. This page was last reviewed in{" "}
            {REVIEWED}. Always confirm eligibility and current amounts on the official portal before
            you buy or apply. Ecometrics is not affiliated with any of these programmes.
          </p>
        </div>

        <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <Card>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Sun className="size-5 text-emerald-500" />
              Rooftop solar estimator
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Based on the PM Surya Ghar central subsidy.
            </p>

            <div className="mt-6 space-y-5">
              <label className="block text-sm">
                <span className="flex justify-between">
                  System size <span className="font-medium tabular-nums">{kw} kW</span>
                </span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={0.5}
                  value={kw}
                  onChange={(e) => setKw(+e.target.value)}
                  className="mt-2 w-full accent-emerald-500"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  Installed cost per kW (₹)
                  <input
                    type="number"
                    min={0}
                    value={costPerKw}
                    onChange={(e) => setCostPerKw(Math.max(0, +e.target.value || 0))}
                    className={`${inp} mt-1.5`}
                  />
                </label>
                <label className="block text-sm">
                  Your tariff (₹ per unit)
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={tariff}
                    onChange={(e) => setTariff(Math.max(0, +e.target.value || 0))}
                    className={`${inp} mt-1.5`}
                  />
                </label>
              </div>
            </div>
          </Card>

          <Card className="border-emerald-500/20 bg-emerald-500/5">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-6">
              <Result label="Central subsidy" value={inr.format(subsidy)} />
              <Result label="Your cost after subsidy" value={inr.format(net)} />
              <Result
                label="Electricity generated"
                value={`~${num.format(monthlyKwh)} kWh/month`}
              />
              <Result label="Bill savings" value={`~${inr.format(yearlySaving)}/year`} />
              <Result label="CO₂ avoided" value={`~${num.format(co2Monthly)} kg/month`} />
              <Result
                label="Simple payback"
                value={payback ? `~${num.format(payback)} years` : "—"}
              />
            </dl>
            <p className="mt-6 text-xs leading-5 text-muted-foreground">
              Assumes ~4 kWh per kW per day and India's grid average of 0.71 kg CO₂/kWh. Real output
              depends on location, shading and orientation, and savings depend on your DISCOM's net
              metering rules. Systems above 3 kW still receive at most ₹78,000.
            </p>
          </Card>
        </section>

        <section className="grid items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <YouTube video={VIDEOS.solarPanels} />
          <div>
            <h2 className="text-xl font-semibold tracking-tight">New to rooftop solar?</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              This short TED-Ed lesson explains how a solar cell turns sunlight into electricity,
              and why panels still need the grid or a battery at night. With net metering, the
              daytime surplus from your roof is credited against what you draw after dark.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold tracking-tight">Programmes</h2>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  aria-pressed={filter === c}
                  className={`rounded-full border px-3 py-1 text-xs transition ${
                    filter === c
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {shown.map((p) => {
              const Icon = p.icon;
              return (
                <Card key={p.name} className="flex flex-col">
                  {p.image && (
                    <CreditedImage
                      image={p.image}
                      className="mb-4"
                      imgClassName="aspect-[16/9] object-bottom"
                    />
                  )}
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <h3 className="font-semibold">{p.name}</h3>
                      <p className="text-xs text-muted-foreground">{p.by}</p>
                    </div>
                  </div>
                  <dl className="mt-4 flex-1 space-y-3 text-sm leading-6">
                    <Row label="Who can apply">{p.who}</Row>
                    <Row label="What you get">{p.benefit}</Row>
                    <Row label="Climate impact">{p.climate}</Row>
                  </dl>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm text-emerald-500 underline-offset-4 hover:underline"
                  >
                    Official portal
                    <ExternalLink className="size-3.5" />
                  </a>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}

function Result({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
