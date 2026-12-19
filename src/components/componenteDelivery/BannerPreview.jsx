import React from "react";
import * as LucideIcons from "lucide-react";
import { Card } from "../ui/card";

const BannerPreview = ({ config = {} }) => {
  const theme = config.theme || "red";
  const bgColor = config.bg_color || "#E11D48";
  const textColor = config.text_color || "#FFFFFF";
  const gradientColor = config.gradient_color || "#9F1239";
  const auraColor = config.aura_color || "#ffffff";
  const borderRadius = config.border_radius || "1.5";
  const tag = config.tag || "EXCLUSIVO";
  const title = config.title || "Título";
  const subtitle = config.subtitle || "Subtítulo";
  const offer = config.offer || "OFERTA";

  const Icon =
    config.icon_name && LucideIcons[config.icon_name]
      ? LucideIcons[config.icon_name]
      : null;

  const themeClass =
    theme === "red"
      ? "bg-rose-600 text-white"
      : theme === "black"
        ? "bg-zinc-950 text-white"
        : theme === "white"
          ? "border border-border bg-white text-zinc-950"
          : "";

  const bannerStyle = {
    backgroundColor: bgColor,
    color: textColor,
    backgroundImage: config.gradient
      ? `linear-gradient(135deg, ${bgColor}, ${gradientColor})`
      : "none",
    borderRadius: `${borderRadius}rem`,
    ...(theme === "glass" && bgColor.startsWith("#")
      ? { backgroundColor: `${bgColor}4D` }
      : {}),
  };

  return (
    <Card className="mx-auto h-[680px] w-full max-w-[340px] gap-0 overflow-hidden rounded-[2.5rem] border-8 border-foreground bg-background p-0 py-0 shadow-xl">
      <div className="relative h-full overflow-hidden rounded-[1.9rem] bg-background text-foreground">
        <div
          className="absolute left-1/2 top-0 z-20 h-5 w-28 -translate-x-1/2 rounded-b-2xl bg-foreground"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between px-4 pb-2 pt-3 text-[11px] font-semibold">
          <span>9:41</span>
          <div className="flex items-center gap-2">
            <LucideIcons.Wifi size={12} aria-hidden="true" />
            <LucideIcons.Battery size={12} aria-hidden="true" />
          </div>
        </div>

        <div className="flex items-center justify-between px-3 py-2">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-md bg-foreground text-background">
              <LucideIcons.Bell size={14} aria-hidden="true" />
            </div>
            <span className="text-base font-black italic leading-none">
              FIRE WOK
            </span>
          </div>
          <div className="flex size-8 items-center justify-center rounded-full border bg-muted">
            <LucideIcons.Users
              size={14}
              className="text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="mb-4 mt-2 px-3">
          <div className="flex items-center gap-2 rounded-full border-0 bg-muted px-3 py-2 text-xs text-muted-foreground shadow-sm">
            <LucideIcons.Search size={14} aria-hidden="true" />
            <span>¿Qué comerás hoy?</span>
          </div>
        </div>

        <div className="mb-4 px-3">
          <div
            className={`relative overflow-hidden px-4 py-4 shadow-sm ${themeClass} ${
              theme === "glass" ? "border border-white/20 backdrop-blur-md" : ""
            }`}
            style={bannerStyle}
          >
            {config.has_aura && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at center, ${auraColor} 0%, transparent 70%)`,
                }}
                aria-hidden="true"
              />
            )}

            <div className="relative z-10">
              <div className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider">
                {config.has_icon && Icon && (
                  <Icon size={12} strokeWidth={3} aria-hidden="true" />
                )}
                <span>{tag}</span>
              </div>
              <p className="truncate text-lg font-extrabold leading-tight">
                {title}
              </p>
              <p className="mt-1 truncate text-xs opacity-90">{subtitle}</p>
              <div className="mt-3 inline-flex rounded-full bg-black/20 px-3 py-1 text-xs font-extrabold">
                {offer}
              </div>
            </div>
          </div>
        </div>

        <div className="px-3">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-bold text-foreground">Categorías</span>
            <span className="cursor-pointer text-xs font-bold text-destructive">
              Ver todo
            </span>
          </div>
          <div className="flex justify-between gap-2 overflow-hidden px-1">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex w-1/4 flex-col items-center text-center"
              >
                <div className="mb-2 aspect-square w-full rounded-lg border bg-muted shadow-sm" />
                <span className="text-[9px] font-medium text-muted-foreground">
                  Categoría
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-center justify-around border-t bg-background py-3 shadow-lg">
          <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <LucideIcons.LayoutGrid size={20} aria-hidden="true" />
          </div>
          <div className="h-1.5 w-10 rounded-full bg-muted" />
          <div className="h-1.5 w-10 rounded-full bg-muted" />
        </div>
      </div>
    </Card>
  );
};

export default BannerPreview;
