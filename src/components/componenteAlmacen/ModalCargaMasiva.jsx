import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  UploadCloud,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Download,
  ArrowRight,
} from "lucide-react";
import axiosInstance from "@/api/AxiosInstance";
import ToastAlert from "../componenteToast/ToastAlert";
import { Badge } from "../ui/badge";
import { useForm, Controller } from "react-hook-form";

export function ModalCargaMasiva({ handleClose, onUpdate }) {
  const [archivo, setArchivo] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [reporteResultados, setReporteResultados] = useState(null);

  const { control, watch, handleSubmit } = useForm({
    defaultValues: {
      actualizar_existentes: false,
      modo_actualizacion: "sumar", // "sumar" | "reemplazar"
      transferir_inventario: false,
    },
  });

  const isUpdating = watch("actualizar_existentes");
  const modoActualizacion = watch("modo_actualizacion");
  const isTransfering = watch("transferir_inventario");

  // Genera y descarga una plantilla CSV lista para abrir en Excel
  const handleDescargarPlantilla = () => {
    const encabezados =
      "nombre,presentacion,laboratorio,marca,lote,precioUnit,cantidad\n";
    const ejemplo =
      "Paracetamol 500mg,Caja x 100 tab,Genfar,Genfar,L-2026,15.50,20\n";
    const blob = new Blob(["\uFEFF" + encabezados + ejemplo], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "plantilla_importacion_productos.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSubirExcel = handleSubmit(async (data) => {
    if (!archivo) {
      ToastAlert(
        "error",
        "Por favor, selecciona un archivo Excel (.xlsx o .csv)",
      );
      return;
    }

    const formData = new FormData();
    formData.append("archivo_excel", archivo);
    formData.append(
      "actualizar_existentes",
      data.actualizar_existentes ? 1 : 0,
    );
    formData.append("modo_actualizacion", data.modo_actualizacion);
    formData.append(
      "transferir_inventario",
      data.transferir_inventario ? 1 : 0,
    );

    try {
      setCargando(true);
      setReporteResultados(null);

      const response = await axiosInstance.post(
        "/almacen/importar-masivo",
        formData,
      );

      if (response.data.success === true || response.data.success === "true") {
        ToastAlert("success", response.data.message);
        setReporteResultados(response.data.resultados);
        onUpdate();
      } else {
        ToastAlert(
          "error",
          response.data.message || "Error al procesar el archivo",
        );
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Ocurrió un error de conexión.";
      ToastAlert("error", errorMessage);
      console.error("Error Carga Masiva:", error);
    } finally {
      setCargando(false);
    }
  });

  return (
    <div className="p-4 flex flex-col gap-4 max-h-[82vh] overflow-y-auto">
      {/* --- GUÍA CLARA PARA EL USUARIO + PLANTILLA --- */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 flex items-start gap-3">
        <AlertCircle className="size-5 shrink-0 mt-0.5 text-amber-600" />
        <div className="flex flex-col gap-1.5 flex-1">
          <p className="mb-0 leading-snug">
            <strong>Columnas del archivo:</strong> Solo <b>nombre</b> es
            obligatoria. Opcionales: <b>presentacion</b>, <b>laboratorio</b>,{" "}
            <b>marca</b>, <b>lote</b>, <b>precio</b> (o <b>precioUnit</b>) y{" "}
            <b>cantidad</b> (o <b>stock</b>).
          </p>
          <ul className="text-xs text-amber-800 list-disc pl-4 space-y-0.5">
            <li>
              Si dejas <b>cantidad</b> vacía, entrará con <b>0</b>.
            </li>
            <li>
              Al actualizar un producto, si dejas <b>precio</b> vacío o en 0, se
              mantendrá su precio actual.
            </li>
          </ul>
          <div className="pt-1">
            <button
              type="button"
              onClick={handleDescargarPlantilla}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 underline hover:text-amber-700"
            >
              <Download className="size-3.5" />
              Descargar plantilla de ejemplo (.csv)
            </button>
          </div>
        </div>
      </div>

      {/* --- SELECTOR DE ARCHIVO --- */}
      <div className="flex flex-col items-center justify-center border-2 border-dashed border-border/70 rounded-xl p-5 bg-muted/20">
        <FileSpreadsheet className="size-9 text-muted-foreground mb-2" />
        <input
          type="file"
          id="file-upload"
          accept=".xlsx, .csv, .xls"
          className="hidden"
          onChange={(e) => {
            setArchivo(e.target.files[0]);
            setReporteResultados(null);
          }}
        />
        <label
          htmlFor="file-upload"
          className="cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 h-9 px-4 py-2"
        >
          {archivo ? archivo.name : "Seleccionar archivo Excel o CSV"}
        </label>
      </div>

      {/* --- OPCIONES DE IMPORTACIÓN --- */}
      <div className="flex flex-col gap-3.5 rounded-xl border p-3.5 bg-muted/20">
        {/* Opción 1: Qué hacer con productos que ya existen */}
        <div className="flex flex-col gap-2.5">
          <label className="flex items-start gap-3 cursor-pointer">
            <div className="relative shrink-0 mt-0.5">
              <Controller
                name="actualizar_existentes"
                control={control}
                render={({ field }) => (
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                  />
                )}
              />
              <div
                className={`block w-11 h-6 rounded-full transition-colors ${
                  isUpdating ? "bg-primary" : "bg-muted-foreground/30"
                }`}
              />
              <div
                className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${
                  isUpdating ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-foreground">
                Actualizar productos ya registrados
              </span>
              <span className="text-xs text-muted-foreground">
                {isUpdating
                  ? "Los productos que ya existan modificarán su stock y precio según el archivo."
                  : "Solo se agregarán productos nuevos; los repetidos serán ignorados."}
              </span>
            </div>
          </label>

          {/* Sub-opción desplegable: Sumar vs Reemplazar (elimina cualquier duda) */}
          {isUpdating && (
            <Controller
              name="modo_actualizacion"
              control={control}
              render={({ field }) => (
                <div className="ml-14 grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => field.onChange("sumar")}
                    className={`text-left p-2.5 rounded-lg border text-xs transition-all ${
                      field.value === "sumar"
                        ? "border-primary bg-primary/10 text-foreground font-medium"
                        : "border-border bg-background text-muted-foreground hover:bg-muted/50"
                    }`}
                  >
                    <div className="font-semibold text-foreground">
                      + Sumar al stock actual
                    </div>
                    <div className="text-[11px] opacity-80 mt-0.5">
                      Ej: Tenías 5 + subes 20 = <b>25</b>. Ideal para compras
                      nuevas.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => field.onChange("reemplazar")}
                    className={`text-left p-2.5 rounded-lg border text-xs transition-all ${
                      field.value === "reemplazar"
                        ? "border-primary bg-primary/10 text-foreground font-medium"
                        : "border-border bg-background text-muted-foreground hover:bg-muted/50"
                    }`}
                  >
                    <div className="font-semibold text-foreground">
                      = Reemplazar stock exacto
                    </div>
                    <div className="text-[11px] opacity-80 mt-0.5">
                      Ej: Tenías 5, subes 20 = <b>20</b>. Ideal para corregir o
                      conteo físico.
                    </div>
                  </button>
                </div>
              )}
            />
          )}
        </div>

        <div className="border-t border-border/60" />

        {/* Opción 2: Destino del stock importado */}
        <label className="flex items-start gap-3 cursor-pointer">
          <div className="relative shrink-0 mt-0.5">
            <Controller
              name="transferir_inventario"
              control={control}
              render={({ field }) => (
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              )}
            />
            <div
              className={`block w-11 h-6 rounded-full transition-colors ${
                isTransfering ? "bg-primary" : "bg-muted-foreground/30"
              }`}
            />
            <div
              className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${
                isTransfering ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground">
              Enviar stock directo a Ventas (Inventario)
            </span>
            <span className="text-xs text-muted-foreground">
              {isTransfering
                ? "Las unidades del archivo irán directo al mostrador de ventas (en Almacén quedará en 0)."
                : "Las unidades del archivo se guardarán únicamente en el Almacén Central."}
            </span>
          </div>
        </label>
      </div>

      {/* --- REPORTE DETALLADO CON ANTES Y DESPUÉS --- */}
      {reporteResultados && (
        <div className="flex flex-col gap-3 border rounded-xl p-4 bg-muted/10">
          <h4 className="text-sm font-bold text-foreground mb-0">
            Resumen de importación:
          </h4>

          {/* 1. Nuevos */}
          {reporteResultados.subidos?.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="size-4" /> Nuevos agregados (
                {reporteResultados.subidos.length}):
              </span>
              <div className="max-h-28 overflow-y-auto flex flex-col gap-1 pr-1">
                {reporteResultados.subidos.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-md text-emerald-900"
                  >
                    <span className="font-medium truncate max-w-[180px]">
                      {item.nombre} ({item.laboratorio})
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-semibold">
                        {item.stock_nuevo} und. ({item.destino})
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-emerald-100 border-emerald-300"
                      >
                        {item.codigo}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Actualizados */}
          {reporteResultados.actualizados?.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-blue-600 flex items-center gap-1">
                <RefreshCw className="size-4" /> Actualizados (
                {reporteResultados.actualizados.length}):
              </span>
              <div className="max-h-28 overflow-y-auto flex flex-col gap-1 pr-1">
                {reporteResultados.actualizados.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs bg-blue-50 border border-blue-200 px-2.5 py-1.5 rounded-md text-blue-900"
                  >
                    <span className="font-medium truncate max-w-[170px]">
                      {item.nombre} ({item.laboratorio})
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-semibold inline-flex items-center gap-1">
                        {item.destino}: {item.stock_anterior}
                        <ArrowRight className="size-3" />
                        {item.stock_nuevo}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-blue-100 border-blue-300"
                      >
                        {item.codigo}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Omitidos */}
          {reporteResultados.no_subidos?.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-amber-600 flex items-center gap-1">
                <XCircle className="size-4" /> Omitidos (
                {reporteResultados.no_subidos.length}):
              </span>
              <div className="max-h-28 overflow-y-auto flex flex-col gap-1 pr-1">
                {reporteResultados.no_subidos.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 text-xs bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-md text-amber-900"
                  >
                    <span className="font-medium truncate max-w-[160px]">
                      {item.nombre} ({item.laboratorio})
                    </span>
                    <span className="text-[10px] italic text-amber-700 text-right">
                      {item.motivo}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- BOTONES DE ACCIÓN --- */}
      <div className="flex justify-end gap-2 mt-1 border-t pt-3">
        <Button variant="outline" onClick={handleClose} disabled={cargando}>
          {reporteResultados ? "Cerrar" : "Cancelar"}
        </Button>
        <Button
          onClick={handleSubirExcel}
          disabled={cargando}
          className="gap-2"
        >
          <UploadCloud size={18} />
          {cargando ? "Procesando..." : "Subir e Importar"}
        </Button>
      </div>
    </div>
  );
}
