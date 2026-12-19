import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../../api/AxiosInstance";
import ToastAlert from "../../components/componenteToast/ToastAlert";

import BannerEditor from "../../components/componenteDelivery/BannerEditor";
import BannerList from "../../components/componenteDelivery/BannerList";
import BannerPreview from "../../components/componenteDelivery/BannerPreview";
import { Badge } from "../../components/ui/badge";

// Arquitectura: Mantenemos las propiedades que necesita la UI aunque no vayan a la BD.
const INITIAL_CONFIG = {
  tag: "EXCLUSIVO",
  title: "¡Súper Descuento!",
  subtitle: "Solo en nuestra App",
  offer: "40% OFF",
  code: "APP40",
  theme: "red",
  bg_color: "#E11D48",
  text_color: "#FFFFFF",
  has_icon: true,
  icon_name: "Flame",
  gradient: true,
  gradient_color: "#9F1239",
  has_aura: true,
  aura_color: "#F87171",
  border_radius: "1.5",
  layout: "simple", // <- RESTAURADO: Necesario para que BannerPreview no colapse
  is_active: true,
};

const Banner = () => {
  const [config, setConfig] = useState(INITIAL_CONFIG);
  const [isEditing, setIsEditing] = useState(false);
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: (formData) => {
      // PATRÓN DTO: Sanitización del payload antes de tocar Laravel
      const payload = { ...formData };
      delete payload.layout; // Evitamos error en Laravel (columna no encontrada)

      const url = isEditing
        ? `delivery/bannerPromo/${payload.id}`
        : "delivery/bannerPromo";
      const method = isEditing ? "put" : "post";

      return axiosInstance[method](url, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      ToastAlert(
        "success",
        isEditing ? "Actualizado con éxito" : "Registrado con éxito",
      );
      handleCancel();
    },
    onError: (error) => {
      const msg = error.response?.data?.message || "Error de conexión";
      ToastAlert("error", msg);
    },
  });

  const handleSave = (formData) => {
    saveMutation.mutate(formData);
  };

  const handleEdit = (banner) => {
    const formattedBanner = {
      ...INITIAL_CONFIG, // Inyectamos defaults visuales primero
      ...banner, // Sobrescribimos con los datos de BD
      has_icon: !!banner.has_icon,
      gradient: !!banner.gradient,
      has_aura: !!banner.has_aura,
      is_active: !!banner.is_active,
    };
    setConfig(formattedBanner);
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    setConfig(INITIAL_CONFIG);
    setIsEditing(false);
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Delivery / Marketing
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Banners promocionales
          </h1>
          <p className="text-sm text-muted-foreground">
            Diseña campañas y revisa cómo se verán en la aplicación.
          </p>
        </div>
        <Badge variant="outline" className="h-7 w-fit gap-2 px-3">
          <span
            className="size-1.5 rounded-full bg-emerald-500"
            aria-hidden="true"
          />
          Generador de banners
        </Badge>
      </header>

      <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="min-w-0">
          <BannerEditor
            key={isEditing ? `edit-${config.id}` : "new"}
            initialData={config}
            onLiveChange={setConfig}
            onSave={handleSave}
            isEditing={isEditing}
            onCancel={handleCancel}
          />
        </div>

        <aside className="min-w-0 space-y-3 xl:sticky xl:top-6 xl:self-start">
          <div>
            <h2 className="text-sm font-semibold">Vista previa</h2>
            <p className="text-xs text-muted-foreground">
              Se actualiza mientras editas el banner.
            </p>
          </div>
          <BannerPreview config={config} />
        </aside>
      </div>

      <section aria-label="Banners configurados">
        <BannerList onEdit={handleEdit} />
      </section>
    </div>
  );
};

export default Banner;
