import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, User, TrendingUp } from "lucide-react";

const prioridadColors = {
  "Alta": "bg-red-100 text-red-800 border-red-200",
  "Media": "bg-yellow-100 text-yellow-800 border-yellow-200",
  "Baja": "bg-green-100 text-green-800 border-green-200",
};

const estadoColors = {
  "En curso": "bg-blue-100 text-blue-800 border-blue-200",
  "Finalizado": "bg-green-100 text-green-800 border-green-200",
  "En pausa": "bg-gray-100 text-gray-800 border-gray-200",
};

export default function ProjectCard({ proyecto, onEdit, onDelete }) {
  return (
    <Card className="card-hover border border-gray-200" data-testid={`project-card-${proyecto.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="project-nombre">
              {proyecto.nombre}
            </h3>
            <div className="flex gap-2 flex-wrap">
              <Badge 
                className={`${estadoColors[proyecto.estado]} text-xs font-medium`}
                data-testid="project-estado"
              >
                {proyecto.estado}
              </Badge>
              <Badge 
                className={`${prioridadColors[proyecto.prioridad]} text-xs font-medium`}
                data-testid="project-prioridad"
              >
                {proyecto.prioridad}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <User className="h-4 w-4" />
          <span data-testid="project-responsable">{proyecto.responsable}</span>
        </div>

        {proyecto.avance_mvp !== undefined && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 flex items-center gap-1">
                <TrendingUp className="h-4 w-4" />
                Avance MVP
              </span>
              <span className="font-semibold text-gray-900" data-testid="project-avance">
                {proyecto.avance_mvp}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-300"
                style={{ width: `${proyecto.avance_mvp}%` }}
              ></div>
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(proyecto)}
            className="flex-1"
            data-testid="btn-edit-proyecto"
          >
            <Edit className="h-4 w-4 mr-1" />
            Editar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(proyecto.id)}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            data-testid="btn-delete-proyecto"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}