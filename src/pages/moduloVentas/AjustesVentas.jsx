import MetodoPago from "../../components/componentesVentas/componentesAjustesVentas/MetodoPago";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { GetMetodosPago } from "../../service/accionesVentas/GetMetodosPago";
import axiosInstance from "../../api/AxiosInstance";
import ToastAlert from "../../components/componenteToast/ToastAlert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "../../components/ui/skeleton";

export default function AjustesVentas() {
  const queryClient = useQueryClient();

  const {
    data: metodosPago,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["metodosPago"],
    queryFn: GetMetodosPago,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const handleCambiarEstado = async (id) => {
    try {
      // Petición para cambiar el estado (bandera) del método de pago
      const response = await axiosInstance.put(`/metodos-pagos/${id}`);
      if (response.data.success) {
        ToastAlert("success", "Estado del método de pago actualizado");
        queryClient.invalidateQueries(["metodosPago"]);
      } else {
        ToastAlert("error", "No se pudo actualizar el estado");
      }
      // Refresca la lista de métodos de pago
    } catch (error) {
      ToastAlert("error", "Error al cambiar el estado del método de pago");
      console.error("Error al cambiar el estado del método de pago:", error);
    }
  };

  return (
    <div className="grid grid-cols-12 gap-3">
      <div className="col-span-full">
        <Card className="">
          <CardHeader className="border-0">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Ajustes de venta
            </h1>
          </CardHeader>
          <CardContent className="">
            {isLoading && (
              <div aria-busy="true" className="space-y-3">
                <span className="sr-only" role="status">
                  Cargando métodos de pago...
                </span>
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between gap-4 rounded-lg border p-4"
                  >
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                    <Skeleton className="size-8" />
                    <Skeleton className="size-4" />
                  </div>
                ))}
              </div>
            )}
            {isError && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
              >
                Error al cargar métodos de pago.
              </p>
            )}
            {!isLoading && !isError && (
              <MetodoPago
                metodos={metodosPago}
                onToggle={handleCambiarEstado}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
