import { ArrowRight, Gift, Users } from "lucide-react";
import { Link } from "react-router-dom";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";

export function BannerFidelizacion({
  botonAction,
  setModalAddCampaña,
}) {
  const isCreateAction = botonAction === "crear";

  return (
    <Card className="flex h-full min-h-[280px] justify-between gap-0 py-0">
      <CardHeader className="gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg border bg-muted/50 text-foreground">
            <Gift className="size-5" aria-hidden="true" />
          </div>
          <span className="rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
            Fidelización
          </span>
        </div>
        <div className="space-y-1.5">
          <CardTitle className="text-lg tracking-tight">
            Haz que tus clientes vuelvan
          </CardTitle>
          <CardDescription className="max-w-md leading-relaxed">
            Crea un programa de beneficios para reconocer a tus clientes
            frecuentes y fortalecer su relación con tu negocio.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 items-end px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
        <div className="flex w-full flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="size-4 shrink-0" aria-hidden="true" />
            <span>Gestiona tus campañas desde un solo lugar</span>
          </div>
          {isCreateAction ? (
            <Button
              type="button"
              onClick={() => setModalAddCampaña(true)}
              className="gap-2"
            >
              Crear programa
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button asChild className="gap-2">
              <Link to="/clientes/fidelizacion">
                Ver fidelización
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
