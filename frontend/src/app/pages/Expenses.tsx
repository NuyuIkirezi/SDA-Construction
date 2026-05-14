import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Trash2, Filter } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { toast } from 'react-toastify';
import { expensesApi, Expense, ExpenseRequest } from '../api/expensesApi';
import { projectsApi, Project } from '../api/projectsApi';
import { formatCurrency } from '../utils/format';

const categories = ['Materials', 'Labor', 'Equipment', 'Transportation', 'Other'];

const STATUS_COLORS: Record<Expense['status'], string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
};

const emptyForm = { projectId: '', category: '', description: '', amount: '', date: '' };

export default function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    Promise.all([
      expensesApi.getAll(),
      projectsApi.getAll(),
    ]).then(([expRes, projRes]) => {
      setExpenses(expRes.data.data);
      setProjects(projRes.data.data);
    }).catch(() => toast.error('Failed to load data')).finally(() => setLoading(false));
  }, []);

  const filtered = expenses.filter(e => {
    const catMatch = filterCategory === 'all' || e.category === filterCategory;
    const statusMatch = filterStatus === 'all' || e.status === filterStatus;
    return catMatch && statusMatch;
  });

  const totalExpenses = filtered.reduce((sum, e) => sum + e.amount, 0);

  const handleAdd = async () => {
    try {
      const req: ExpenseRequest = {
        projectId: parseInt(formData.projectId),
        category: formData.category,
        description: formData.description,
        amount: parseFloat(formData.amount),
        date: formData.date,
      };
      const res = await expensesApi.create(req);
      setExpenses([res.data.data, ...expenses]);
      setIsAddDialogOpen(false);
      setFormData(emptyForm);
      toast.success('Expense recorded successfully');
    } catch {
      toast.error('Failed to add expense');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this expense?')) return;
    try {
      await expensesApi.delete(id);
      setExpenses(expenses.filter(e => e.id !== id));
      toast.success('Expense deleted');
    } catch {
      toast.error('Failed to delete expense');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Expense Management</h1>
          <p className="text-gray-500 mt-1">Track and manage project expenses</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-brand hover:bg-brand-dark text-white">
              <Plus className="h-4 w-4 mr-2" /> Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Expense</DialogTitle>
              <DialogDescription>Record a new project expense</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Project</Label>
                <Select value={formData.projectId} onValueChange={(v) => setFormData({ ...formData, projectId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                  <SelectContent>
                    {projects.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Category</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Description</Label>
                <Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Enter description" />
              </div>
              <div>
                <Label>Amount ($)</Label>
                <Input type="number" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} placeholder="0" />
              </div>
              <div>
                <Label>Date</Label>
                <Input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); setFormData(emptyForm); }}>Cancel</Button>
                <Button onClick={handleAdd} className="bg-brand hover:bg-brand-dark text-white">Add Expense</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="text-white bg-gradient-to-r from-brand to-brand-dark">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80">Total Expenses (Filtered)</p>
              <p className="text-4xl font-bold mt-2">{formatCurrency(totalExpenses)}</p>
            </div>
            <div className="text-right">
              <p className="text-white/80">Number of Expenses</p>
              <p className="text-4xl font-bold mt-2">{filtered.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Filter className="h-5 w-5" /> Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Category</Label>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Expense Records</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-gray-500 py-8">Loading expenses...</p>
          ) : filtered.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No expenses found.</p>
          ) : (
            <div className="space-y-4">
              {filtered.map((expense) => (
                <div key={expense.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{expense.description}</h3>
                        <Badge className={STATUS_COLORS[expense.status]}>{expense.status}</Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                        <div>
                          <p className="text-sm text-gray-600">Project</p>
                          <p className="font-medium text-gray-900">{expense.projectName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Category</p>
                          <p className="font-medium text-gray-900">{expense.category}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Amount</p>
                          <p className="font-bold text-lg text-orange-600">{formatCurrency(expense.amount)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Date</p>
                          <p className="font-medium text-gray-900">{expense.date}</p>
                        </div>
                      </div>
                      <div className="mt-3">
                        <p className="text-sm text-gray-600">Approved by: <span className="font-medium text-gray-900">{expense.approvedBy}</span></p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(expense.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
