import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import MVPCard from "@/components/MVPCard";
import MVPForm from "@/components/MVPForm";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function MVPs() {
  const [mvps, setMvps] = useState([]);
  const [proyectos, setProyectos] = useState([]);
  const [filteredMvps, setFilteredMvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMvp, setEditingMvp] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const filtered = mvps.filter(m => {
      const proyecto = proyectos.find(p => p.id === m.proyecto_id);
      const proyectoNombre = proyecto ? proyecto.nombre : "";
      
      return m.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
             proyectoNombre.toLowerCase().includes(searchTerm.toLowerCase());
    });
    setFilteredMvps(filtered);
  }, [searchTerm, mvps, proyectos]);

  const fetchData = async () => {
    try {
      const [mvpsRes, proyectosRes] = await Promise.all([
        axios.get(`${API}/mvps`),
        axios.get(`${API}/proyectos`)
      ]);
      setMvps(mvpsRes.data);
      setProyectos(proyectosRes.data);
      setFilteredMvps(mvpsRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Error al cargar los MVPs");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/mvps/${id}`);
      toast.success("MVP eliminado exitosamente");
      fetchData();
    } catch (error) {
      console.error("Error deleting MVP:", error);
      toast.error("Error al eliminar el MVP");
    }
  };

  const handleEdit = (mvp) => {
    setEditingMvp(mvp);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingMvp(null);
    fetchData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div data-testid="mvps-container">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">MVPs</h1>
          <p className="text-lg text-gray-600">Visualiza y gestiona todos los MVPs de tus proyectos</p>
        </div>
        <Button 
          onClick={() => setIsFormOpen(true)}
          className="bg-gray-900 hover:bg-gray-800 text-white"
          data-testid="btn-nuevo-mvp"
        >
          <Plus className="mr-2 h-4 w-4" />
          Nuevo MVP
        </Button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            type="text"
            placeholder="Buscar MVPs por nombre o proyecto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 py-6 text-base"
            data-testid="search-mvps"
          />
        </div>
      </div>

      {/* MVPs Grid */}
      {filteredMvps.length === 0 ? (
        <div className="text-center py-16" data-testid="no-mvps">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No hay MVPs</h3>
          <p className="text-gray-500">Comienza creando tu primer MVP</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMvps.map((mvp) => {
            const proyecto = proyectos.find(p => p.id === mvp.proyecto_id);
            return (
              <MVPCard
                key={mvp.id}
                mvp={mvp}
                proyecto={proyecto}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            );
          })}
        </div>
      )}

      {/* Form Dialog */}
      {isFormOpen && (
        <MVPForm
          mvp={editingMvp}
          proyectos={proyectos}
          isOpen={isFormOpen}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
}