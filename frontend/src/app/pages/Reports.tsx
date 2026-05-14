import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FileText, Download, Calendar, TrendingUp } from 'lucide-react';
import { useState as useLocalState } from 'react';
import { toast } from 'react-toastify';
import { projectsApi } from '../api/projectsApi';
import { budgetsApi, Budget } from '../api/budgetsApi';
import { expensesApi, Expense } from '../api/expensesApi';
import { materialsApi } from '../api/materialsApi';
import { formatCurrency } from '../utils/format';

const PIE_COLORS = ['#1F7267', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

export default function Reports() {
  const [reportType, setReportType] = useState('budget');
  const [timePeriod, setTimePeriod] = useState('monthly');
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [projectCount, setProjectCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [materialsCount, setMaterialsCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      budgetsApi.getAll(),
      expensesApi.getAll(),
      projectsApi.getAll(),
      materialsApi.getAll(),
      materialsApi.getLowStock(),
    ]).then(([bRes, eRes, pRes, mRes, lRes]) => {
      setBudgets(bRes.data.data);
      setExpenses(eRes.data.data);
      const projs = pRes.data.data;
      setProjectCount(projs.length);
      setActiveCount(projs.filter(p => p.status === 'IN_PROGRESS').length);
      setCompletedCount(projs.filter(p => p.status === 'COMPLETED').length);
      setMaterialsCount(mRes.data.data.length);
      setLowStockCount(lRes.data.data.length);
    }).catch(() => toast.error('Failed to load report data'))
      .finally(() => setLoading(false));
  }, []);

  const budgetChartData = budgets.map(b => ({
    name: b.projectName.length > 15 ? b.projectName.substring(0, 15) + '…' : b.projectName,
    budget: b.allocated,
    spent: b.spent,
    remaining: b.remaining,
  }));

  const categoryTotals = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});
  const pieData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));

  const monthlyTotals = expenses.reduce<Record<string, number>>((acc, e) => {
    const month = e.date?.substring(0, 7) ?? 'Unknown';
    acc[month] = (acc[month] || 0) + e.amount;
    return acc;
  }, {});
  const monthlyData = Object.entries(monthlyTotals)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, expenses]) => ({ month: month.substring(5), expenses }));

  const totalAllocated = budgets.reduce((s, b) => s + b.allocated, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const utilization = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

  const generateReport = () => toast.info(`Generating ${reportType} report for ${timePeriod} period...`);
  const exportReport = (format: string) => toast.info(`Exporting report as ${format.toUpperCase()}...`);

  if (loading) return <p className="text-center text-gray-500 py-12">Loading reports...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-500 mt-1">View project summaries and generate reports</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" /> Generate Report</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Report Type</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="budget">Budget Summary</SelectItem>
                  <SelectItem value="expenses">Expense Report</SelectItem>
                  <SelectItem value="materials">Materials Inventory</SelectItem>
                  <SelectItem value="projects">Project Progress</SelectItem>
                  <SelectItem value="comprehensive">Comprehensive Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Time Period</label>
              <Select value={timePeriod} onValueChange={setTimePeriod}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={generateReport} className="flex-1 bg-brand hover:bg-brand-dark text-white">
                <FileText className="h-4 w-4 mr-2" /> Generate
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Export Report</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {['pdf', 'excel', 'csv'].map(fmt => (
              <Button key={fmt} variant="outline" onClick={() => exportReport(fmt)}>
                <Download className="h-4 w-4 mr-2" /> Export as {fmt.toUpperCase()}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {budgetChartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Project Budget Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={budgetChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-15} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
                <Bar dataKey="budget" fill="#1F7267" name="Allocated Budget" />
                <Bar dataKey="spent" fill="#f59e0b" name="Spent" />
                <Bar dataKey="remaining" fill="#10b981" name="Remaining" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pieData.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Expenses by Category</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100} dataKey="value">
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {pieData.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                      <span className="text-sm text-gray-700">{item.name}</span>
                    </div>
                    <span className="text-sm font-semibold">{formatCurrency(item.value)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {monthlyData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Calendar className="h-5 w-5" /> Monthly Expense Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="expenses" fill="#1F7267" name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader><CardTitle>Summary Statistics</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-brand-light">
              <p className="text-sm font-medium text-brand">Active Projects</p>
              <p className="text-3xl font-bold mt-2 text-brand">{activeCount}</p>
              <p className="text-xs mt-1 text-brand">of {projectCount} total</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-green-900 font-medium">Completed Projects</p>
              <p className="text-3xl font-bold text-green-900 mt-2">{completedCount}</p>
              <p className="text-xs text-green-700 mt-1">of {projectCount} total</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <p className="text-sm text-orange-900 font-medium">Total Budget Utilization</p>
              <p className="text-3xl font-bold text-orange-900 mt-2">{utilization.toFixed(1)}%</p>
              <p className="text-xs text-orange-700 mt-1">{formatCurrency(totalSpent)} of {formatCurrency(totalAllocated)}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-purple-900 font-medium">Materials in Stock</p>
              <p className="text-3xl font-bold text-purple-900 mt-2">{materialsCount}</p>
              <p className="text-xs text-purple-700 mt-1">{lowStockCount} low stock alerts</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
