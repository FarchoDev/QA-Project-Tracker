import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, FolderKanban, TrendingUp } from "lucide-react";
import { Switch } from "@/components/ui/switch";

const estadoColors = {
  "Planeado": "bg-gray-100 text-gray-800 border-gray-200",
  "En desarrollo": "bg-blue-100 text-blue-800 border-blue-200",
  "En revisión": "bg-yellow-100 text-yellow-800 border-yellow-200",
  "Finalizado": "bg-green-100 text-green-800 border-green-200",
};

export default function MVPCard({ mvp, proyecto, onEdit, onDelete }) {
  return (
    <Card className="card-hover border border-gray-200" data-testid={`mvp-card-${mvp.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="mvp-nombre">
              {mvp.nombre}
            </h3>
            <Badge 
              className={`${estadoColors[mvp.estado]} text-xs font-medium`}
              data-testid="mvp-estado"
            >
              {mvp.estado}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {proyecto && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FolderKanban className="h-4 w-4" />
            <span data-testid="mvp-proyecto">{proyecto.nombre}</span>
          </div>
        )}

        <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
          <span className="text-sm text-gray-600">En Producción</span>
          <Switch 
            checked={mvp.en_produccion} 
            disabled 
            data-testid="mvp-en-produccion"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              Progreso
            </span>
            <span className="font-semibold text-gray-900" data-testid="mvp-avance">
              {mvp.avance_porcentaje}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${mvp.avance_porcentaje}%` }}
            ></div>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(mvp)}
            className="flex-1"
            data-testid="btn-edit-mvp"
          >
            <Edit className="h-4 w-4 mr-1" />
            Editar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(mvp.id)}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            data-testid="btn-delete-mvp"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}