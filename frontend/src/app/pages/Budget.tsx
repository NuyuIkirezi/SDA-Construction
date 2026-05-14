import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { DollarSign, TrendingUp, TrendingDown, Edit } from 'lucide-react';
import { Progress } from '../components/ui/progress';
import { toast } from 'react-toastify';
import { budgetsApi, Budget as BudgetItem } from '../api/budgetsApi';
import { formatCurrency } from '../utils/format';

export default function Budget() {
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBudget, setEditingBudget] = useState<BudgetItem | null>(null);
  const [allocatedAmount, setAllocatedAmount] = useState('');

  useEffect(() => { fetchBudgets(); }, []);

  const fetchBudgets = async () => {
    try {
      const res = await budgetsApi.getAll();
      setBudgets(res.data.data);
    } catch {
      toast.error('Failed to load budgets');
    } finally {
      setLoading(false);
    }
  };

  const totalAllocated = budgets.reduce((sum, b) => sum + b.allocated, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = budgets.reduce((sum, b) => sum + b.remaining, 0);
  const overallUtilization = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

  const handleUpdateBudget = async () => {
    if (!editingBudget) return;
    try {
      const res = await budgetsApi.updateAllocated(editingBudget.projectId, parseFloat(allocatedAmount));
      setBudgets(budgets.map(b => b.id === editingBudget.id ? res.data.data : b));
      setEditingBudget(null);
      setAllocatedAmount('');
      toast.success('Budget updated successfully');
    } catch {
      toast.error('Failed to update budget');
    }
  };

  if (loading) return <p className="text-center text-gray-500 py-12">Loading budgets...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Budget Management</h1>
        <p className="text-gray-500 mt-1">Monitor and manage project budgets</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Allocated</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalAllocated)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-brand" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(totalSpent)}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Remaining</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(totalRemaining)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Utilization</p>
                <p className="text-2xl font-bold text-brand">{overallUtilization.toFixed(1)}%</p>
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-brand flex items-center justify-center">
                <span className="text-xs font-bold text-brand">{Math.round(overallUtilization)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Project Budget Details</CardTitle></CardHeader>
        <CardContent>
          {budgets.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No budgets found.</p>
          ) : (
            <div className="space-y-6">
              {budgets.map((budget) => (
                <div key={budget.id} className="border-b last:border-0 pb-6 last:pb-0">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{budget.projectName}</h3>
                      <p className="text-sm text-gray-500 mt-1">Budget ID: #{budget.id.toString().padStart(4, '0')}</p>
                    </div>
                    <Dialog open={editingBudget?.id === budget.id} onOpenChange={(open) => !open && setEditingBudget(null)}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => { setEditingBudget(budget); setAllocatedAmount(budget.allocated.toString()); }}>
                          <Edit className="h-4 w-4 mr-2" /> Update Budget
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Update Budget Allocation</DialogTitle>
                          <DialogDescription>Modify the allocated budget for {editingBudget?.projectName}</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="allocated">Allocated Budget ($)</Label>
                            <Input id="allocated" type="number" value={allocatedAmount} onChange={(e) => setAllocatedAmount(e.target.value)} placeholder="Enter amount" />
                          </div>
                          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Current Spent:</span>
                              <span className="font-medium">{formatCurrency(editingBudget?.spent ?? 0)}</span>
                            </div>
                            {allocatedAmount && (
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">New Remaining:</span>
                                <span className="font-medium text-green-600">
                                  {formatCurrency(parseFloat(allocatedAmount) - (editingBudget?.spent || 0))}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => { setEditingBudget(null); setAllocatedAmount(''); }}>Cancel</Button>
                            <Button onClick={handleUpdateBudget} className="bg-brand hover:bg-brand-dark text-white">Update Budget</Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="p-4 rounded-lg bg-brand-light">
                      <p className="text-sm font-medium text-brand">Allocated</p>
                      <p className="text-xl font-bold text-brand">{formatCurrency(budget.allocated)}</p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <p className="text-sm text-orange-900 font-medium">Spent</p>
                      <p className="text-xl font-bold text-orange-900">{formatCurrency(budget.spent)}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-sm text-green-900 font-medium">Remaining</p>
                      <p className="text-xl font-bold text-green-900">{formatCurrency(budget.remaining)}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Budget Utilization</span>
                      <span className="text-sm font-semibold">{budget.utilizationRate.toFixed(1)}%</span>
                    </div>
                    <Progress value={budget.utilizationRate} className="h-3" />
                    {budget.utilizationRate > 90 && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <TrendingDown className="h-4 w-4" /> Warning: Budget utilization exceeds 90%
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
