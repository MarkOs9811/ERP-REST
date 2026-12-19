import { useEffect, useState } from "react";
import { BadgePercent, Gift } from "lucide-react";

import { BannerFidelizacion } from "../componenteCliente/BannerFidelización";
import { CuponActivoHome } from "../componenteCliente/CuponActivo";
import { Button } from "../ui/button";

const SLIDES = [
  { id: 0, label: "Fidelización", icon: Gift },
  { id: 1, label: "Cupones", icon: BadgePercent },
];

export function CarouselMarketingHome() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % SLIDES.length);
    }, 8000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section className="space-y-3" aria-label="Marketing">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Marketing para clientes</h2>
          <p className="text-xs text-muted-foreground">
            Campañas y beneficios disponibles.
          </p>
        </div>
        <div
          className="flex items-center gap-1 rounded-lg border bg-muted/50 p-1"
          role="group"
          aria-label="Seleccionar contenido de marketing"
        >
          {SLIDES.map((slide) => {
            const Icon = slide.icon;
            const isActive = activeSlide === slide.id;

            return (
              <Button
                key={slide.id}
                type="button"
                size="sm"
                variant={isActive ? "secondary" : "ghost"}
                className="gap-1.5"
                onClick={() => setActiveSlide(slide.id)}
                aria-pressed={isActive}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {slide.label}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="min-h-[280px]" aria-live="polite" aria-atomic="true">
        {activeSlide === 0 ? (
          <BannerFidelizacion botonAction="ver" />
        ) : (
          <CuponActivoHome />
        )}
      </div>
    </section>
  );
}
