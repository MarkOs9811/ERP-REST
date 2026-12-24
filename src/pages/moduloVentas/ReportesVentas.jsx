import { useState } from "react";
import FormularioReporte from "../../components/componentesReporte/FormularioReporte";
import ModalReportes from "../../components/componentesReutilizables/ModalReportes";
import axiosInstance from "../../api/AxiosInstance";
import ToastAlert from "../../components/componenteToast/ToastAlert";
import { EstadoIntegraciones } from "../../hooks/EstadoIntegraciones";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "../../components/ui/skeleton";

export function ReportesVentas() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sheetUrl, setSheetUrl] = useState("");
  const [fechas, setFechas] = useState([]);
  const [loadingTipo, setLoadingTipo] = useState(""); // Ej: 'ventas-google', 'ventas-clasico'
  const [tipoGenerado, setTipoGenerado] = useState("");

  const {
    data: estadoGoogleConfig,
    isLoading,
    isError,
    error,
  } = EstadoIntegraciones("Google Service");

  // --- HANDLER PARA GOOGLE SHEETS ---
  const handleReporteGoogle = async (data) => {
    setLoadingTipo(`${data.tipo}-google`);
    try {
      const response = await axiosInstance.post("/reportes/google-sheet", data);

      if (response.data.success) {
        ToastAlert("success", "Reporte generado en Google Sheets", false);
        setSheetUrl(response.data.data);
        setFechas(data);
        setIsModalOpen(true);
        setTipoGenerado(data.tipo);
      } else {
        ToastAlert(
          "error",
          "Error al generar reporte: " + response.data.message,
          false,
        );
      }
    } catch (error) {
      ToastAlert("error", "Hubo un error al generar el reporte.", false);
    } finally {
      setLoadingTipo(""); // desactiva el loading
    }
  };

  // --- HANDLER PARA EXCEL CLÁSICO ---
  const handleReporteClasico = async (data) => {
    setLoadingTipo(`${data.tipo}-clasico`);
    try {
      const response = await axiosInstance.post("/reportes/clasico", data, {
        responseType: "blob", // Para descargar el archivo binario
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `Reporte_${data.tipo}_${data.fechaInicio}.xlsx`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      ToastAlert("success", "Excel descargado con éxito", false);
    } catch (error) {
      if (
        error.response &&
        error.response.data instanceof Blob &&
        error.response.data.type === "application/json"
      ) {
        const errorText = await error.response.data.text();
        const errorJson = JSON.parse(errorText);
        ToastAlert(
          "error",
          errorJson.message || "Error al generar reporte",
          false,
        );
      } else {
        ToastAlert("error", "Hubo un error al descargar el Excel.", false);
      }
    } finally {
      setLoadingTipo("");
    }
  };

  if (isLoading) {
    return (
      <Card aria-busy="true">
        <span className="sr-only" role="status">
          Cargando configuración de reportes...
        </span>
        <CardHeader className="border-b">
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="space-y-4 rounded-xl border p-4">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-9 w-full" />
              <div className="flex gap-2">
                <Skeleton className="h-9 flex-1" />
                <Skeleton className="h-9 flex-1" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }
  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
      >
        No se pudo cargar la configuración de reportes: {error.message}
      </div>
    );
  }

  return (
    <Card className="">
      <CardHeader className="m-0 border-0">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Reportes
        </h1>
      </CardHeader>
      <CardContent className="grid grid-cols-12 gap-3 mb-4">
        <FormularioReporte
          titulo="Reporte de Ventas"
          onSubmitGoogle={handleReporteGoogle}
          onSubmitClasico={handleReporteClasico}
          isLoadingGoogle={loadingTipo === "ventas-google"}
          isLoadingClasico={loadingTipo === "ventas-clasico"}
          tipo="ventas"
          estadoIntegracionGoogle={estadoGoogleConfig}
        />

        <FormularioReporte
          titulo="Reporte de Cajas"
          onSubmitGoogle={handleReporteGoogle}
          onSubmitClasico={handleReporteClasico}
          isLoadingGoogle={loadingTipo === "cajas-google"}
          isLoadingClasico={loadingTipo === "cajas-clasico"}
          tipo={"cajas"}
          estadoIntegracionGoogle={estadoGoogleConfig}
        />

        <FormularioReporte
          titulo="Reporte de Inventario"
          onSubmitGoogle={handleReporteGoogle}
          onSubmitClasico={handleReporteClasico}
          isLoadingGoogle={loadingTipo === "inventario-google"}
          isLoadingClasico={loadingTipo === "inventario-clasico"}
          tipo={"inventario"}
          estadoIntegracionGoogle={estadoGoogleConfig}
        />

        <FormularioReporte
          titulo="Reporte de Compras"
          onSubmitGoogle={handleReporteGoogle}
          onSubmitClasico={handleReporteClasico}
          isLoadingGoogle={loadingTipo === "compras-google"}
          isLoadingClasico={loadingTipo === "compras-clasico"}
          tipo="compras"
          estadoIntegracionGoogle={estadoGoogleConfig}
        />
      </CardContent>

      {/* Modal para mostrar la hoja de cálculo */}
      <ModalReportes
        isOpen={isModalOpen}
        setIsOpen={setIsModalOpen}
        sheetUrl={sheetUrl}
        titulo={tipoGenerado}
        fondo="bg-background"
        data={fechas}
        tamaño="max-w-7xl"
      />
    </Card>
  );
}
