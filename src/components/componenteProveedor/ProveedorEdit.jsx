import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Building2,
  IdCard,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  Save,
  UserRound,
} from "lucide-react";
import ToastAlert from "../componenteToast/ToastAlert";
import axiosInstance from "../../api/AxiosInstance";
import {
  handleInputChange,
  handleSelectChange,
  limitTelefonoInput,
  validateTelefono,
} from "../../hooks/InputHandlers";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Skeleton } from "../ui/skeleton";

export function ProveedorEdit({
  dataProveedor,
  handleProveedorUpdated,
  handleCloseModal,
}) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm();

  const [tipoDocumento, setTipoDocumento] = useState("DNI");
  const [numeroDocumento, setNumeroDocumento] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (dataProveedor) {
      setTipoDocumento(dataProveedor.tipo_documento || "DNI");
      setNumeroDocumento(dataProveedor.numero_documento || "");

      reset({
        tipo_documento: dataProveedor.tipo_documento || "DNI",
        numero_documento: dataProveedor.numero_documento || "",
        telefono: dataProveedor.telefono || "",
        nombre: dataProveedor.nombre || "",
        contacto: dataProveedor.contacto || "",
        direccion: dataProveedor.direccion || "",
        correo: dataProveedor.email || "",
      });
    }
  }, [dataProveedor, reset]);

  if (!dataProveedor) {
    return (
      <div
        role="status"
        aria-label="Cargando datos del proveedor"
        className="space-y-5"
      >
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full max-w-sm" />
        </div>
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-52 w-full rounded-lg" />
      </div>
    );
  }

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const response = await axiosInstance.put(
        `/proveedores/updateProveedores/${dataProveedor.id}`,
        data,
      );
      if (response.data.success) {
        ToastAlert("success", response.data.message);
        handleCloseModal();
        handleProveedorUpdated();
      } else {
        ToastAlert("error", response.data.message);
      }
    } catch (error) {
      if (error.response) {
        const errors = error.response.data.errors;

        for (const field in errors) {
          if (errors.hasOwnProperty(field)) {
            ToastAlert("error", errors[field].join(", "));
          }
        }
      } else {
        ToastAlert("error", "Error al actualizar el proveedor.");
      }
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
      aria-busy={loading}
    >
      <Card className="shadow-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Documento y contacto</CardTitle>
          <CardDescription>
            Datos de identificación y teléfono principal.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label
              htmlFor="tipo_documento"
              className="flex items-center gap-2"
            >
              <IdCard className="size-4 text-muted-foreground" />
              Tipo de documento
            </Label>
            <select
              id="tipo_documento"
              aria-invalid={Boolean(errors.tipo_documento)}
              aria-describedby={
                errors.tipo_documento ? "tipo_documento-error" : undefined
              }
              className={`h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring/50 ${
                errors.tipo_documento
                  ? "border-destructive focus-visible:ring-destructive"
                  : ""
              }`}
              {...register("tipo_documento", {
                required: "Este campo es obligatorio",
              })}
              value={tipoDocumento}
              onChange={handleSelectChange(
                setTipoDocumento,
                setValue,
                "tipo_documento",
                [{ name: "numero_documento", setter: setNumeroDocumento }],
              )}
            >
              <option value="DNI">DNI</option>
              <option value="RUC">RUC</option>
            </select>
            {errors.tipo_documento && (
              <p
                id="tipo_documento-error"
                className="text-sm text-destructive"
              >
                {errors.tipo_documento.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="numero_documento"
              className="flex items-center gap-2"
            >
              <IdCard className="size-4 text-muted-foreground" />
              Número de documento
            </Label>
            <Input
              id="numero_documento"
              type="text"
              placeholder={tipoDocumento === "DNI" ? "00000000" : "00000000000"}
              aria-invalid={Boolean(errors.numero_documento)}
              aria-describedby={
                errors.numero_documento ? "numero_documento-error" : undefined
              }
              value={numeroDocumento}
              {...register("numero_documento", {
                required: "Este campo es obligatorio",
                minLength: {
                  value: tipoDocumento === "DNI" ? 8 : 11,
                  message: `Debe tener ${tipoDocumento === "DNI" ? "8" : "11"} caracteres`,
                },
                maxLength: {
                  value: tipoDocumento === "DNI" ? 8 : 11,
                  message: `Debe tener ${tipoDocumento === "DNI" ? "8" : "11"} caracteres`,
                },
              })}
              onChange={handleInputChange(
                setNumeroDocumento,
                setValue,
                "numero_documento",
                /^\d*$/,
                tipoDocumento === "DNI" ? 8 : 11,
              )}
            />
            {errors.numero_documento && (
              <p
                id="numero_documento-error"
                className="text-sm text-destructive"
              >
                {errors.numero_documento.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="telefono" className="flex items-center gap-2">
              <Phone className="size-4 text-muted-foreground" />
              Teléfono
            </Label>
            <Input
              id="telefono"
              type="text"
              placeholder="9XXXXXXXX"
              aria-invalid={Boolean(errors.telefono)}
              aria-describedby={errors.telefono ? "telefono-error" : undefined}
              {...register("telefono", {
                required: "Este campo es obligatorio",
                validate: validateTelefono,
              })}
              onInput={limitTelefonoInput}
            />
            {errors.telefono && (
              <p id="telefono-error" className="text-sm text-destructive">
                {errors.telefono.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Información del proveedor</CardTitle>
          <CardDescription>
            Nombre comercial, responsable y medios de contacto.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="nombre" className="flex items-center gap-2">
              <Building2 className="size-4 text-muted-foreground" />
              Nombre
            </Label>
            <Input
              id="nombre"
              type="text"
              placeholder="Nombre del proveedor"
              aria-invalid={Boolean(errors.nombre)}
              aria-describedby={errors.nombre ? "nombre-error" : undefined}
              {...register("nombre", {
                required: "Este campo es obligatorio",
              })}
            />
            {errors.nombre && (
              <p id="nombre-error" className="text-sm text-destructive">
                {errors.nombre.message}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="contacto" className="flex items-center gap-2">
              <UserRound className="size-4 text-muted-foreground" />
              Encargado o contacto
            </Label>
            <Input
              id="contacto"
              type="text"
              placeholder="Nombre de contacto"
              aria-invalid={Boolean(errors.contacto)}
              aria-describedby={errors.contacto ? "contacto-error" : undefined}
              {...register("contacto", {
                required: "Este campo es obligatorio",
              })}
            />
            {errors.contacto && (
              <p id="contacto-error" className="text-sm text-destructive">
                {errors.contacto.message}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="direccion" className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" />
              Dirección
            </Label>
            <Input
              id="direccion"
              type="text"
              placeholder="Dirección del proveedor"
              aria-invalid={Boolean(errors.direccion)}
              aria-describedby={errors.direccion ? "direccion-error" : undefined}
              {...register("direccion", {
                required: "Este campo es obligatorio",
              })}
            />
            {errors.direccion && (
              <p id="direccion-error" className="text-sm text-destructive">
                {errors.direccion.message}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="correo" className="flex items-center gap-2">
              <Mail className="size-4 text-muted-foreground" />
              Correo electrónico
            </Label>
            <Input
              id="correo"
              type="email"
              placeholder="correo@ejemplo.com"
              aria-invalid={Boolean(errors.correo)}
              aria-describedby={errors.correo ? "correo-error" : undefined}
              {...register("correo", {
                required: "Este campo es obligatorio",
                pattern: {
                  value: /^[^@ ]+@[^@ ]+\.[^@ .]{2,}$/,
                  message: "Correo inválido",
                },
              })}
            />
            {errors.correo && (
              <p id="correo-error" className="text-sm text-destructive">
                {errors.correo.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          onClick={handleCloseModal}
          variant="outline"
          disabled={loading}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <LoaderCircle
                className="size-4 motion-safe:animate-spin"
                aria-hidden="true"
              />
              Guardando...
            </>
          ) : (
            <>
              <Save className="size-4" aria-hidden="true" />
              Guardar cambios
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
