import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import ProjectCard from "@/components/ProjectCard";
import ProjectForm from "@/components/ProjectForm";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Proyectos() {
  const [proyectos, setProyectos] = useState([]);
  const [filteredProyectos, setFilteredProyectos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProyecto, setEditingProyecto] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchProyectos();
  }, []);

  useEffect(() => {
    const filtered = proyectos.filter(p => 
      p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.responsable.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProyectos(filtered);
  }, [searchTerm, proyectos]);

  const fetchProyectos = async () => {
    try {
      const response = await axios.get(`${API}/proyectos`);
      setProyectos(response.data);
      setFilteredProyectos(response.data);
    } catch (error) {
      console.error("Error fetching proyectos:", error);
      toast.error("Error al cargar los proyectos");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/proyectos/${id}`);
      toast.success("Proyecto eliminado exitosamente");
      fetchProyectos();
    } catch (error) {
      console.error("Error deleting proyecto:", error);
      toast.error("Error al eliminar el proyecto");
    }
  };

  const handleEdit = (proyecto) => {
    setEditingProyecto(proyecto);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingProyecto(null);
    fetchProyectos();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div data-testid="proyectos-container">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Proyectos</h1>
          <p className="text-lg text-gray-600">Gestiona todos tus proyectos en un solo lugar</p>
        </div>
        <Button 
          onClick={() => setIsFormOpen(true)}
          className="bg-gray-900 hover:bg-gray-800 text-white"
          data-testid="btn-nuevo-proyecto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Proyecto
        </Button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            type="text"
            placeholder="Buscar proyectos por nombre o responsable..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 py-6 text-base"
            data-testid="search-proyectos"
          />
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProyectos.length === 0 ? (
        <div className="text-center py-16" data-testid="no-proyectos">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No hay proyectos</h3>
          <p className="text-gray-500">Comienza creando tu primer proyecto</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProyectos.map((proyecto) => (
            <ProjectCard
              key={proyecto.id}
              proyecto={proyecto}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Form Dialog */}
      {isFormOpen && (
        <ProjectForm
          proyecto={editingProyecto}
          isOpen={isFormOpen}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
}