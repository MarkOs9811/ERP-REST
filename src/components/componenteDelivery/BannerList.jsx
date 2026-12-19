import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../../api/AxiosInstance";
import * as LucideIcons from "lucide-react";

import { GetData } from "../../service/CRUD/GetData";
import ToastAlert from "../componenteToast/ToastAlert";
import ModalAlertQuestion from "../componenteToast/ModalAlertQuestion";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Checkbox } from "../ui/checkbox";

const BannerList = ({ onEdit }) => {
  const queryClient = useQueryClient();
  const [modalState, setModalState] = useState({
    show: false,
    banner: null,
  });

  const { data: banners = [], isLoading } = useQuery({
    queryKey: ["banners"],
    queryFn: () => GetData("delivery/banners"),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, is_active }) => {
      await axiosInstance.patch(`/delivery/bannerPromo/${id}/status`, {
        is_active,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      ToastAlert("success", "Estado actualizado correctamente");
    },
    onError: (error) => {
      const msg = error.response?.data?.message || "Error al actualizar estado";
      ToastAlert("error", msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await axiosInstance.delete(`/delivery/bannerPromo/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });

  const openDeleteModal = (banner) => {
    setModalState({ show: true, banner });
  };

  const closeDeleteModal = () => {
    setModalState({ show: false, banner: null });
  };

  const handleConfirmDelete = async (id) => {
    try {
      await deleteMutation.mutateAsync(id);
      ToastAlert("success", "Banner eliminado con éxito");
      return true;
    } catch (error) {
      const msg =
        error.response?.data?.message || "Error al eliminar el banner";
      ToastAlert("error", msg);
      return false;
    }
  };

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground"
        role="status"
      >
        <LucideIcons.LoaderCircle
          className="size-4 animate-spin"
          aria-hidden="true"
        />
        Cargando banners...
      </div>
    );
  }

  return (
    <>
      <Card className="gap-0 py-0">
        <CardHeader className="border-b p-4">
          <CardTitle className="flex items-center gap-2">
            <LucideIcons.LayoutGrid size={20} aria-hidden="true" />
            Banners Activos
          </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-col gap-2 p-4">
          {Array.isArray(banners) && banners.length > 0 ? (
            banners.map((banner) => (
              <div
                key={banner.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="h-[30px] w-[50px] shrink-0 rounded-md border bg-muted"
                    style={{
                      backgroundColor: banner.bg_color,
                      ...(banner.gradient
                        ? {
                            backgroundImage: `linear-gradient(135deg, ${banner.bg_color}, ${banner.gradient_color})`,
                          }
                        : {}),
                    }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{banner.title}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {banner.tag} • {banner.offer}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={Boolean(banner.is_active)}
                    disabled={
                      statusMutation.isPending &&
                      statusMutation.variables?.id === banner.id
                    }
                    onCheckedChange={(checked) =>
                      statusMutation.mutate({
                        id: banner.id,
                        is_active: checked === true,
                      })
                    }
                    aria-label={`Cambiar estado de ${banner.title}`}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => onEdit(banner)}
                    aria-label={`Editar ${banner.title}`}
                  >
                    <LucideIcons.Edit2 size={16} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    onClick={() => openDeleteModal(banner)}
                    aria-label={`Eliminar ${banner.title}`}
                  >
                    <LucideIcons.Trash2 size={16} aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No hay banners configurados.
            </p>
          )}
        </CardContent>
      </Card>

      <ModalAlertQuestion
        show={modalState.show}
        idEliminar={modalState.banner?.id}
        nombre={modalState.banner?.title}
        tipo="banner"
        pregunta="¿Estás seguro de eliminar este"
        handleEliminar={handleConfirmDelete}
        handleCloseModal={closeDeleteModal}
        loading={deleteMutation.isPending}
      />
    </>
  );
};

export default BannerList;
