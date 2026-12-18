"use client";

import { useEffect, useState } from "react";
import ServiceCard from "./serviceCard";
import type { FashionService } from "../types/fashion";
import { mockFashionServices } from "../mocks/mockFashion";
import { useActiveSection } from "./useScrollSpy";
import { useLanguage } from "../lib/languageContext";

export default function ServicesSection() {
    const [services, setServices] = useState<FashionService[]>([]);
    const { t } = useLanguage();

    const active = useActiveSection(services.map((s) => s.id));

    useEffect(() => {
        async function load() {
            try {
                // replace later with API call
                setServices(mockFashionServices);
            } catch {
                setServices(mockFashionServices);
            }
        }

        load();
    }, []);

    return (
        <section className="relative py-14 md:py-20 bg-[#0b0615] text-white overflow-hidden">

            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#4c1d95,transparent_70%)] opacity-40" />

            <div className="relative max-w-7xl mx-auto px-5 md:px-6">

                <div className="text-center mb-6 md:mb-12">
                    <p className="eyebrow mb-3">{t.nav.services}</p>
                    <h2 className="text-3xl md:text-5xl font-extrabold font-serif">
                        {t.servicesSection.title}
                    </h2>
                    <p className="text-gray-300 mt-3 text-sm md:text-base">
                        {t.servicesSection.subtitle}
                    </p>
                </div>

                <div className="rail md:grid-cols-2 lg:grid-cols-3 md:gap-6">
                    {services.map((service) => (
                        <ServiceCard
                            key={service.id}
                            service={service}
                            active={active === service.id}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}