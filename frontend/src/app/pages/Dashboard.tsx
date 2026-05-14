import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { FolderKanban, DollarSign, Receipt, Package, TrendingUp, AlertCircle } from 'lucide-react';
import { Progress } from '../components/ui/progress';
import { toast } from 'react-toastify';
import { projectsApi, Project } from '../api/projectsApi';
import { budgetsApi, Budget } from '../api/budgetsApi';
import { materialsApi } from '../api/materialsApi';
import { formatCurrency } from '../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [materialsCount, setMaterialsCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      projectsApi.getAll(),
      budgetsApi.getAll(),
      materialsApi.getAll(),
      materialsApi.getLowStock(),
    ]).then(([projRes, budgetRes, matRes, lowRes]) => {
      setProjects(projRes.data.data);
      setBudgets(budgetRes.data.data);
      setMaterialsCount(matRes.data.data.length);
      setLowStockCount(lowRes.data.data.length);
    }).catch(() => toast.error('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  const activeProjects = projects.filter(p => p.status === 'IN_PROGRESS');
  const totalAllocated = budgets.reduce((s, b) => s + b.allocated, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const totalRemaining = totalAllocated - totalSpent;
  const utilization = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

  const stats = [
    { name: 'Active Projects', value: activeProjects.length.toString(), icon: FolderKanban, color: 'bg-brand' },
    { name: 'Total Budget', value: formatCurrency(totalAllocated), icon: DollarSign, color: 'bg-emerald-500' },
    { name: 'Total Expenses', value: formatCurrency(totalSpent), icon: Receipt, color: 'bg-amber-500' },
    { name: 'Materials Stock', value: materialsCount.toString(), icon: Package, color: 'bg-violet-500' },
  ];

  const alerts = [
    ...(lowStockCount > 0 ? [{ id: 1, type: 'warning', message: `${lowStockCount} material(s) are running low on stock` }] : []),
    ...budgets.filter(b => b.utilizationRate > 90).map(b => ({
      id: b.id + 100,
      type: 'warning',
      message: `${b.projectName} is approaching budget limit (${b.utilizationRate.toFixed(0)}%)`,
    })),
  ];

  if (loading) return <p className="text-center text-gray-500 py-12">Loading dashboard...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {user?.name}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-500">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Recent Projects</CardTitle></CardHeader>
          <CardContent>
            {projects.length === 0 ? (
              <p className="text-gray-500 text-sm">No projects yet.</p>
            ) : (
              <div className="space-y-6">
                {projects.slice(0, 5).map((project) => {
                  const budget = budgets.find(b => b.projectId === project.id);
                  return (
                    <div key={project.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{project.name}</p>
                          {budget && (
                            <p className="text-sm text-gray-500">
                              {formatCurrency(budget.spent)} / {formatCurrency(budget.allocated)}
                            </p>
                          )}
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs ${
                          project.status === 'IN_PROGRESS' ? 'bg-green-100 text-green-700' :
                          project.status === 'PLANNING' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {project.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Progress</span>
                          <span className="font-medium">{project.progress}%</span>
                        </div>
                        <Progress value={project.progress} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Alerts & Notifications</CardTitle></CardHeader>
          <CardContent>
            {alerts.length === 0 ? (
              <p className="text-sm text-gray-500">No alerts at this time.</p>
            ) : (
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div key={alert.id} className="flex gap-3">
                    <AlertCircle className="h-5 w-5 flex-shrink-0 text-orange-500" />
                    <p className="text-sm text-gray-900">{alert.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" /> Budget Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Total Allocated Budget</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalAllocated)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Expenses</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(totalSpent)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Remaining</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(totalRemaining)}</p>
              </div>
            </div>
            <Progress value={utilization} className="h-3" />
            <p className="text-sm text-gray-600">{utilization.toFixed(1)}% of total budget utilized</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
