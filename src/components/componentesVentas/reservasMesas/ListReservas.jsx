import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, CalendarDays, Search } from "lucide-react";
import axiosInstance from "../../../api/AxiosInstance";
import { CondicionCarga } from "../../componentesReutilizables/CondicionCarga";
import ToastAlert from "../../componenteToast/ToastAlert";
import ModalAlertQuestion from "../../componenteToast/ModalAlertQuestion"; // Asegúrate de que la ruta sea correcta

import { CardReservas } from "./CardReservas";
import { Button } from "../../ui/button";

export default function ListReservas({ irAFormulario }) {
  const queryClient = useQueryClient();

  const [fechaFiltro, setFechaFiltro] = useState(
    new Date().toISOString().split("T")[0],
  );

  //  Estado para tu Modal de Confirmación
  const [modalDelete, setModalDelete] = useState({
    show: false,
    id: null,
    nombre: "",
  });

  const {
    data: reservas = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["reservasActivas"],
    queryFn: async () => {
      const response = await axiosInstance.get("/vender/reservas");
      return response.data.data;
    },
  });

  //  Función adaptada para tu ModalAlertQuestion (Debe retornar true/false)
  const handleEliminarConfirmado = async (id) => {
    try {
      const response = await axiosInstance.delete(`/vender/reservas/${id}`);
      if (response.data.success) {
        ToastAlert("success", "Reserva anulada correctamente");
        queryClient.invalidateQueries(["reservasActivas"]);
        queryClient.invalidateQueries(["mesas"]);
        return true;
      }
      return false;
    } catch (error) {
      ToastAlert("error", "Error al cancelar la reserva");
      return false;
    }
  };

  const reservasFiltradas = reservas.filter(
    (r) => r.fecha_reserva === fechaFiltro, // ✅ Verifica cómo te lo devuelve el backend
  );

  return (
    <div className="flex flex-col h-full bg-background">
      {" "}
      {/* Fondo blanco limpio */}
      <div className="p-3 border-b shrink-0">
        <div className="flex justify-between items-center mb-3">
          <span className="font-bold text-foreground text-sm">
            {reservasFiltradas.length} Reservas Programadas
          </span>
          <Button
            className="btn-principal justify-center whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-8 text-xs flex items-center gap-1 rounded-full px-3 shadow-sm"
            onClick={() => irAFormulario(null)} // null = Crear nueva
            variant="default"
          >
            <Plus size={14} /> Nueva
          </Button>
        </div>

        <div className="flex gap-2">
          <div className="flex w-full items-stretch">
            <span className="inline-flex items-center rounded-md border-input px-3 text-sm border-0 bg-transparent text-muted-foreground">
              <CalendarDays size={14} />
            </span>
            <input
              type="date"
              className="h-9 w-full rounded-md px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 border-s-0 ps-0 bg-muted"
              value={fechaFiltro}
              onChange={(e) => setFechaFiltro(e.target.value)}
              style={{ boxShadow: "none" }}
            />
          </div>
        </div>
      </div>
      <div
        className="overflow-x-hidden reservas-container"
        style={{ backgroundColor: "#f8f9fa" }}
      >
        <CondicionCarga
          isLoading={isLoading}
          isError={isError}
          loadingType="skeleton"
          mode="list"
        >
          {reservasFiltradas.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-50 py-5">
              <Search size={40} className="mb-3" />
              <p className="mb-0">No hay reservas para esta fecha</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3">
              {reservasFiltradas.map((reserva) => (
                <CardReservas
                  key={reserva.id}
                  reserva={reserva}
                  setModalDelete={setModalDelete}
                  irAFormulario={irAFormulario}
                />
              ))}
            </div>
          )}
        </CondicionCarga>
      </div>
      {/*  Tu Modal de Confirmación integrado */}
      <ModalAlertQuestion
        show={modalDelete.show}
        idEliminar={modalDelete.id}
        nombre={modalDelete.nombre}
        tipo="la reserva de"
        pregunta="¿Estás seguro de anular"
        handleEliminar={handleEliminarConfirmado}
        handleCloseModal={() =>
          setModalDelete({ show: false, id: null, nombre: "" })
        }
      />
    </div>
  );
}
