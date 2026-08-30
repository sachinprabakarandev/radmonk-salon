"use client";

import { useState } from "react";
import { Wand2 } from "lucide-react";
import { AutoScrollRail } from "@/components/AutoScrollRail";
import {
  getSubservices,
  serviceDetail,
  servicePrice,
  serviceTitle,
  subserviceDetail,
  subserviceKey,
  subservicePrice,
  subserviceTitle
} from "@/lib/service-utils";
import type { Service } from "@/lib/types";

export function ServiceRail({ services }: { services: Service[] }) {
  const [openServiceKey, setOpenServiceKey] = useState<string | null>(null);

  return (
    <AutoScrollRail
      className="-mx-4 overflow-x-auto px-4 pb-5 [scrollbar-width:thin]"
      speed={90}
      trackClassName="flex w-max snap-x gap-5"
    >
      {services.map((service, index) => {
        const key = service.id ?? service.serviceId ?? serviceTitle(service);
        const subservices = getSubservices(service);
        const isOpen = openServiceKey === key;

        return (
          <article
            key={key}
            className="group min-h-[22rem] w-[82vw] max-w-[23rem] shrink-0 snap-start rounded-[1.75rem] border border-ink/10 bg-white p-6 shadow-soft transition duration-500 hover:-translate-y-2 md:w-[22rem]"
            style={{ transitionDelay: `${index * 45}ms` }}
          >
            <div className="mb-10 flex h-12 w-12 items-center justify-center rounded-full bg-cream text-berry transition group-hover:bg-ink group-hover:text-gold">
              <Wand2 size={20} />
            </div>
            <h3 className="font-display text-4xl font-semibold">{serviceTitle(service)}</h3>
            <p className="mt-4 leading-7 text-ink/58">{serviceDetail(service)}</p>
            <p className="mt-8 text-sm font-bold uppercase tracking-[0.16em] text-berry">
              {servicePrice(service)}
            </p>

            {subservices.length ? (
              <button
                className="mt-5 inline-flex rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink/55 transition hover:border-berry/30 hover:text-berry"
                onClick={() => setOpenServiceKey(isOpen ? null : key)}
                type="button"
              >
                {isOpen ? "Hide subservices" : "View subservices"}
              </button>
            ) : null}

            {isOpen ? (
              <div className="mt-6 border-t border-ink/10 pt-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-berry">Subservices</p>
                <div className="grid gap-3">
                  {subservices.map((subservice, subIndex) => {
                    const price = subservicePrice(subservice);
                    const detail = subserviceDetail(subservice);
                    const duration = typeof subservice === "string" ? "" : subservice.durationMinutes;

                    return (
                      <div key={subserviceKey(subservice, subIndex)} className="rounded-2xl border border-ink/10 bg-cream/55 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-semibold text-ink">{subserviceTitle(subservice)}</p>
                          {price ? <p className="shrink-0 text-xs font-bold uppercase tracking-[0.14em] text-berry">{price}</p> : null}
                        </div>
                        {detail ? <p className="mt-2 text-sm leading-6 text-ink/58">{detail}</p> : null}
                        {duration ? <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-moss">{duration} min</p> : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </article>
        );
      })}
    </AutoScrollRail>
  );
}
