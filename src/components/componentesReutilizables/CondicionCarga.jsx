import { AlertTriangle } from "lucide-react";
import { Skeleton } from "../ui/skeleton";

export function CondicionCarga({
  isLoading,
  isError,
  children,
  mode = "default",
  loadingType = "spinner",
  errorMessage = "No se pudo cargar la información.",
}) {
  if (isLoading) {
    if (loadingType === "skeleton") {
      if (mode === "single-card") {
        return (
          <div
            aria-busy="true"
            className="flex h-full min-h-28 w-full flex-col justify-between rounded-xl border bg-card p-4"
          >
            <span className="sr-only" role="status">
              Cargando...
            </span>
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="mt-4 h-8 w-3/5" />
            <Skeleton className="mt-3 h-3 w-1/3" />
          </div>
        );
      }

      if (mode === "cards") {
        return (
          <div
            aria-busy="true"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            <span className="sr-only" role="status">
              Cargando...
            </span>
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="rounded-xl border bg-card p-4">
                <Skeleton className="mx-auto size-10 rounded-full" />
                <Skeleton className="mx-auto mt-3 h-4 w-2/3" />
                <Skeleton className="mx-auto mt-2 h-3 w-1/2" />
                <Skeleton className="mt-4 h-8 w-full" />
              </div>
            ))}
          </div>
        );
      }

      if (mode === "list") {
        return (
          <div aria-busy="true" className="space-y-3 p-3">
            <span className="sr-only" role="status">
              Cargando...
            </span>
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-xl border bg-card p-3"
              >
                <Skeleton className="size-10 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-3 w-3/5" />
                </div>
                <Skeleton className="h-8 w-16 shrink-0" />
              </div>
            ))}
          </div>
        );
      }

      if (mode === "chart") {
        return (
          <div
            aria-busy="true"
            className="min-h-64 space-y-4 rounded-xl border bg-card p-4"
          >
            <span className="sr-only" role="status">
              Cargando...
            </span>
            <Skeleton className="h-5 w-2/5" />
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="mt-5 h-44 w-full" />
          </div>
        );
      }

      return (
        <div
          aria-busy="true"
          className="w-full space-y-3 rounded-xl border bg-card p-4"
        >
          <span className="sr-only" role="status">
            Cargando...
          </span>
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      );
    }

    // === NUEVO MODO: SINGLE CARD (Para widgets individuales) ===
    if (mode === "single-card") {
      return (
        <div className="skeleton-card p-3 h-full w-full">
          {/* Estructura interna igual, pero SIN el loop map() y SIN col-md-3 */}
          <div className="skeleton-bar skeleton-title"></div>
          <div className="skeleton-bar skeleton-text"></div>
          <div className="skeleton-bar skeleton-text-short"></div>
          <div className="shimmer-overlay"></div>
        </div>
      );
    }

    // === MODO: GRID DE TARJETAS (Para listados completos como Mesas) ===
    if (mode === "cards") {
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="min-w-0">
              <div className="skeleton-card min-h-32 rounded-xl p-3">
                <div className="skeleton-bar skeleton-title"></div>
                <div className="skeleton-bar skeleton-text"></div>
                <div className="skeleton-bar skeleton-text-short"></div>
                <div className="shimmer-overlay"></div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    // === MODO: DEFAULT (SPINNER) ===
    return (
      <div
        className="flex min-h-[200px] w-full flex-col items-center justify-center p-5"
        style={{ minHeight: "200px" }}
      >
        <div className="modern-spinner"></div>
        <span className="mt-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Cargando...
        </span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="m-0 flex items-start gap-2 rounded-lg border-destructive/30 bg-destructive/10 p-3 text-destructive shadow-sm">
        <AlertTriangle className="mt-1 shrink-0" size={18} />
        <div>
          <div className="text-sm font-semibold">
            No se pudo cargar la información
          </div>
          <div className="mt-1 text-sm">{errorMessage}</div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
