import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban, Target, TrendingUp, Activity } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
      toast.error("Error al cargar las estadísticas");
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    {
      title: "Total Proyectos",
      value: stats?.total_proyectos || 0,
      icon: FolderKanban,
      color: "from-blue-500 to-blue-600",
      testId: "stat-total-proyectos"
    },
    {
      title: "Proyectos Activos",
      value: stats?.proyectos_activos || 0,
      icon: Activity,
      color: "from-green-500 to-green-600",
      testId: "stat-proyectos-activos"
    },
    {
      title: "Total MVPs",
      value: stats?.total_mvps || 0,
      icon: Target,
      color: "from-purple-500 to-purple-600",
      testId: "stat-total-mvps"
    },
    {
      title: "MVPs en Progreso",
      value: stats?.mvps_en_progreso || 0,
      icon: TrendingUp,
      color: "from-orange-500 to-orange-600",
      testId: "stat-mvps-progreso"
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div data-testid="dashboard-container">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-lg text-gray-600">Resumen general de tus proyectos y MVPs</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="border-none shadow-sm" data-testid={stat.testId}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.color}`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Avance Promedio */}
      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl">Avance Promedio de MVPs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-4xl font-bold text-gray-900" data-testid="avance-promedio-value">
                {stats?.avance_promedio || 0}%
              </span>
              <div className="text-sm text-gray-500">del total</div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
                style={{ width: `${stats?.avance_promedio || 0}%` }}
                data-testid="avance-promedio-bar"
              ></div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info adicional */}
      <div className="mt-8 p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">¿Cómo usar QA Tracker?</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">1.</span>
            <span>Crea proyectos en la sección <strong>Proyectos</strong></span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">2.</span>
            <span>Asigna MVPs a cada proyecto desde la sección <strong>MVPs</strong></span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">3.</span>
            <span>Actualiza el progreso y estado de cada MVP para mantener seguimiento</span>
          </li>
        </ul>
      </div>
    </div>
  );
}