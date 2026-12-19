import React, { useEffect } from "react";
import * as LucideIcons from "lucide-react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

function ToggleField({ control, name, label, description }) {
  const id = `banner-${name}`;

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border bg-card p-3.5">
      <div className="min-w-0 space-y-1">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Checkbox
            id={id}
            className="size-5"
            checked={Boolean(field.value)}
            onCheckedChange={(checked) => field.onChange(checked === true)}
          />
        )}
      />
    </div>
  );
}

function ColorField({ control, name, label, fallback = "#ffffff" }) {
  const id = `banner-${name}`;

  return (
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <div className="flex items-center justify-between gap-3 rounded-lg border bg-card p-3">
            <div className="min-w-0 space-y-1">
              <Label htmlFor={id} className="text-sm font-medium">
                {label}
              </Label>
              <span className="block font-mono text-xs uppercase text-muted-foreground">
                {field.value || fallback}
              </span>
            </div>
            <Input
              id={id}
              type="color"
              className="h-10 w-10 shrink-0 cursor-pointer rounded-md p-1"
              value={field.value || fallback}
              onChange={(event) => field.onChange(event.target.value)}
              aria-label={label}
            />
          </div>
        )}
      />
  );
}

const BannerEditor = ({
  initialData,
  onSave,
  isEditing,
  onCancel,
  onLiveChange,
}) => {
  const {
    control,
    handleSubmit,
    register,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: initialData,
  });

  const formData = watch();

  useEffect(() => {
    const subscription = watch((value) => {
      onLiveChange(value);
    });
    return () => subscription.unsubscribe();
  }, [watch, onLiveChange]);

  const presets = [
    {
      name: "Fire Glow",
      config: {
        theme: "custom",
        bg_color: "#9F1239",
        gradient: true,
        gradient_color: "#E11D48",
        has_aura: true,
        aura_color: "#F87171",
        text_color: "#ffffff",
      },
      colorClass: "bg-rose-900",
    },
    {
      name: "Cyber Night",
      config: {
        theme: "custom",
        bg_color: "#09090b",
        gradient: true,
        gradient_color: "#27272a",
        has_aura: true,
        aura_color: "#3b82f6",
        text_color: "#ffffff",
      },
      colorClass: "bg-zinc-950",
    },
    {
      name: "Sunset Glass",
      config: {
        theme: "glass",
        bg_color: "#f97316",
        gradient: true,
        gradient_color: "#fb923c",
        has_aura: true,
        aura_color: "#ffffff",
        text_color: "#ffffff",
      },
      colorClass: "bg-orange-500",
    },
    {
      name: "Green oferta",
      config: {
        theme: "glass",
        bg_color: "#37bd6a",
        gradient: true,
        gradient_color: "#12aa33",
        has_aura: true,
        aura_color: "#ffffff",
        text_color: "#ffffff",
      },
      colorClass: "bg-emerald-500",
    },
  ];

  const applyPreset = (presetConfig) => {
    Object.entries(presetConfig).forEach(([key, value]) => {
      setValue(key, value, {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true,
      });
    });
  };

  return (
    <Card asChild className="gap-0 overflow-hidden p-0 py-0 shadow-sm">
      <form className="gap-0" onSubmit={handleSubmit(onSave)}>
        <CardHeader className="flex flex-col gap-4 border-b bg-muted/20 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-base">
              {isEditing ? "Editar banner" : "Editor de diseño"}
            </CardTitle>
            <CardDescription>
              Define el contenido y personaliza su apariencia.
            </CardDescription>
          </div>
          <div className="space-y-2 sm:text-right">
            <p className="text-xs font-medium text-muted-foreground">
              Temas rápidos
            </p>
            <div className="flex items-center gap-2 sm:justify-end">
              {presets.map((preset) => (
                <Button
                  key={preset.name}
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-8 rounded-full border-2 border-background p-0 shadow-sm ring-1 ring-border transition-transform hover:scale-110"
                  onClick={() => applyPreset(preset.config)}
                  title={preset.name}
                  aria-label={`Aplicar tema ${preset.name}`}
                >
                  <span
                    className={`size-full rounded-full ${preset.colorClass}`}
                    aria-hidden="true"
                  />
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-7 p-5">
          <section className="space-y-4">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">Contenido</h3>
              <p className="text-xs text-muted-foreground">
                El mensaje que verán tus clientes.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="banner-tag">Etiqueta</Label>
                <Input
                  id="banner-tag"
                  className="h-9"
                  placeholder="Ej. EXCLUSIVO"
                  {...register("tag")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="banner-title">
                  Título <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="banner-title"
                  className="h-9"
                  aria-invalid={Boolean(errors.title)}
                  placeholder="Escribe el título del banner"
                  {...register("title", {
                    required: "El título es obligatorio",
                  })}
                />
                {errors.title && (
                  <p className="text-xs text-destructive">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="banner-subtitle">Subtítulo</Label>
                <Input
                  id="banner-subtitle"
                  className="h-9"
                  placeholder="Añade un detalle opcional"
                  {...register("subtitle")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="banner-offer">Oferta</Label>
                <Input
                  id="banner-offer"
                  className="h-9 font-semibold"
                  placeholder="Ej. 40% OFF"
                  {...register("offer")}
                />
              </div>
            </div>
          </section>

          <section className="space-y-4 border-t pt-6">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">Apariencia</h3>
              <p className="text-xs text-muted-foreground">
                Ajusta el tema, la forma y los detalles visuales.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="banner-theme">Tema base</Label>
                <Controller
                  control={control}
                  name="theme"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="banner-theme"
                        className="h-9 w-full"
                      >
                        <SelectValue placeholder="Selecciona un tema" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="red">Fire Red</SelectItem>
                        <SelectItem value="black">Night Black</SelectItem>
                        <SelectItem value="glass">Glass Morphism</SelectItem>
                        <SelectItem value="custom">Personalizado</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="banner-radius">Redondez</Label>
                  <span className="font-mono text-xs text-muted-foreground">
                    {formData.border_radius} rem
                  </span>
                </div>
                <Input
                  id="banner-radius"
                  type="range"
                  className="h-9 cursor-pointer border-0 bg-transparent px-0 shadow-none accent-primary focus-visible:ring-0"
                  min="0"
                  max="3"
                  step="0.25"
                  {...register("border_radius")}
                />
              </div>
            </div>
          </section>

          <section className="space-y-4 border-t pt-6">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">Elementos</h3>
              <p className="text-xs text-muted-foreground">
                Activa o desactiva los elementos del banner.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ToggleField
                control={control}
                name="has_icon"
                label="Icono"
                description="Mostrar un icono junto a la etiqueta."
              />
              <ToggleField
                control={control}
                name="is_active"
                label="Publicado"
                description="El banner estará visible para clientes."
              />
              <ToggleField
                control={control}
                name="gradient"
                label="Gradiente"
                description="Mezclar el color de fondo con otro tono."
              />
              <ToggleField
                control={control}
                name="has_aura"
                label="Aura"
                description="Añadir un brillo suave al fondo."
              />
            </div>

            {formData.has_icon && (
              <div className="max-w-sm space-y-2">
                <Label htmlFor="banner-icon-name">Icono del banner</Label>
                <Controller
                  control={control}
                  name="icon_name"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="banner-icon-name"
                        className="h-9 w-full"
                      >
                        <SelectValue placeholder="Selecciona un icono" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Flame">Fuego</SelectItem>
                        <SelectItem value="Sparkles">Destellos</SelectItem>
                        <SelectItem value="Gift">Regalo</SelectItem>
                        <SelectItem value="Zap">Rayo</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            )}
          </section>

          <section className="space-y-4 border-t pt-6">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">Paleta de colores</h3>
              <p className="text-xs text-muted-foreground">
                Selecciona colores para cada parte del banner.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ColorField
                control={control}
                name="bg_color"
                label="Fondo"
                fallback="#E11D48"
              />
              <ColorField
                control={control}
                name="text_color"
                label="Texto"
                fallback="#FFFFFF"
              />
              {formData.gradient && (
                <ColorField
                  control={control}
                  name="gradient_color"
                  label="Color del gradiente"
                  fallback="#9F1239"
                />
              )}
              {formData.has_aura && (
                <ColorField
                  control={control}
                  name="aura_color"
                  label="Color del aura"
                  fallback="#F87171"
                />
              )}
            </div>
          </section>

          <div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
            {isEditing && (
              <Button
                type="button"
                variant="outline"
                className="sm:min-w-28"
                onClick={onCancel}
              >
                Cancelar
              </Button>
            )}
            <Button type="submit" className="gap-2 sm:min-w-40">
              {isEditing ? (
                <>
                  <LucideIcons.Save aria-hidden="true" />
                  Actualizar banner
                </>
              ) : (
                <>
                  <LucideIcons.Plus aria-hidden="true" />
                  Guardar banner
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </form>
    </Card>
  );
};

export default BannerEditor;
