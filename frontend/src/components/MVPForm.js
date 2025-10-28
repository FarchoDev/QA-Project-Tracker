import { useState, useEffect } from "react";
import axios from "axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function MVPForm({ mvp, proyectos, isOpen, onClose }) {
  const [formData, setFormData] = useState({
    nombre: "",
    proyecto_id: "",
    estado: "Planeado",
    en_produccion: false,
    avance_porcentaje: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mvp) {
      setFormData({
        nombre: mvp.nombre,
        proyecto_id: mvp.proyecto_id,
        estado: mvp.estado,
        en_produccion: mvp.en_produccion,
        avance_porcentaje: mvp.avance_porcentaje,
      });
    } else if (proyectos.length > 0) {
      setFormData(prev => ({ ...prev, proyecto_id: proyectos[0].id }));
    }
  }, [mvp, proyectos]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mvp) {
        const { proyecto_id, ...updateData } = formData;
        await axios.put(`${API}/mvps/${mvp.id}`, updateData);
        toast.success("MVP actualizado exitosamente");
      } else {
        await axios.post(`${API}/mvps`, formData);
        toast.success("MVP creado exitosamente");
      }
      onClose();
    } catch (error) {
      console.error("Error saving MVP:", error);
      toast.error(error.response?.data?.detail || "Error al guardar el MVP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]" data-testid="mvp-form-dialog">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {mvp ? "Editar MVP" : "Nuevo MVP"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre del MVP *</Label>
            <Input
              id="nombre"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required
              data-testid="input-mvp-nombre"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="proyecto">Proyecto *</Label>
            <Select
              value={formData.proyecto_id}
              onValueChange={(value) => setFormData({ ...formData, proyecto_id: value })}
              disabled={!!mvp}
            >
              <SelectTrigger data-testid="select-mvp-proyecto">
                <SelectValue placeholder="Selecciona un proyecto" />
              </SelectTrigger>
              <SelectContent>
                {proyectos.map((proyecto) => (
                  <SelectItem key={proyecto.id} value={proyecto.id}>
                    {proyecto.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="estado">Estado</Label>
            <Select
              value={formData.estado}
              onValueChange={(value) => setFormData({ ...formData, estado: value })}
            >
              <SelectTrigger data-testid="select-mvp-estado">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Planeado">Planeado</SelectItem>
                <SelectItem value="En desarrollo">En desarrollo</SelectItem>
                <SelectItem value="En revisión">En revisión</SelectItem>
                <SelectItem value="Finalizado">Finalizado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="avance">Avance (%)</Label>
            <Input
              id="avance"
              type="number"
              min="0"
              max="100"
              value={formData.avance_porcentaje}
              onChange={(e) => setFormData({ ...formData, avance_porcentaje: parseFloat(e.target.value) })}
              data-testid="input-mvp-avance"
            />
          </div>

          <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg">
            <Label htmlFor="produccion" className="cursor-pointer">En Producción</Label>
            <Switch
              id="produccion"
              checked={formData.en_produccion}
              onCheckedChange={(checked) => setFormData({ ...formData, en_produccion: checked })}
              data-testid="switch-mvp-produccion"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-testid="btn-cancel-mvp"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gray-900 hover:bg-gray-800"
              data-testid="btn-submit-mvp"
            >
              {loading ? "Guardando..." : mvp ? "Actualizar" : "Crear"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}