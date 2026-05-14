import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Edit, Package, AlertTriangle } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { toast } from 'react-toastify';
import { materialsApi, Material, MaterialRequest } from '../api/materialsApi';
import { formatCurrency } from '../utils/format';

const categories = ['Building Materials', 'Structural Materials', 'Road Materials', 'Electrical', 'Plumbing'];
const units = ['Bags', 'Pieces', 'Cubic Meters', 'Tons', 'Liters', 'Units'];

const emptyForm = { name: '', category: '', quantity: '', unit: '', unitPrice: '', minimumStock: '', supplier: '' };

export default function Materials() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => { fetchMaterials(); }, []);

  const fetchMaterials = async () => {
    try {
      const res = await materialsApi.getAll();
      setMaterials(res.data.data);
    } catch {
      toast.error('Failed to load materials');
    } finally {
      setLoading(false);
    }
  };

  const buildRequest = (): MaterialRequest => ({
    name: formData.name,
    category: formData.category,
    quantity: parseInt(formData.quantity),
    unit: formData.unit,
    unitPrice: parseFloat(formData.unitPrice),
    minimumStock: parseInt(formData.minimumStock),
    supplier: formData.supplier,
  });

  const handleAdd = async () => {
    try {
      const res = await materialsApi.create(buildRequest());
      setMaterials([...materials, res.data.data]);
      setIsAddDialogOpen(false);
      setFormData(emptyForm);
      toast.success('Material added successfully');
    } catch {
      toast.error('Failed to add material');
    }
  };

  const handleUpdate = async () => {
    if (!editingMaterial) return;
    try {
      const res = await materialsApi.update(editingMaterial.id, buildRequest());
      setMaterials(materials.map(m => m.id === editingMaterial.id ? res.data.data : m));
      setEditingMaterial(null);
      setFormData(emptyForm);
      toast.success('Material updated successfully');
    } catch {
      toast.error('Failed to update material');
    }
  };

  const openEditDialog = (material: Material) => {
    setEditingMaterial(material);
    setFormData({
      name: material.name,
      category: material.category,
      quantity: material.quantity.toString(),
      unit: material.unit,
      unitPrice: material.unitPrice.toString(),
      minimumStock: material.minimumStock.toString(),
      supplier: material.supplier ?? '',
    });
  };

  const lowStockItems = materials.filter(m => m.lowStock);

  const MaterialForm = () => (
    <div className="space-y-4">
      <div>
        <Label>Material Name</Label>
        <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Enter material name" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Category</Label>
          <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
            <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
            <SelectContent>{categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label>Unit</Label>
          <Select value={formData.unit} onValueChange={(v) => setFormData({ ...formData, unit: v })}>
            <SelectTrigger><SelectValue placeholder="Select unit" /></SelectTrigger>
            <SelectContent>{units.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Quantity</Label>
          <Input type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} placeholder="0" />
        </div>
        <div>
          <Label>Unit Price ($)</Label>
          <Input type="number" value={formData.unitPrice} onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })} placeholder="0.00" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Minimum Stock</Label>
          <Input type="number" value={formData.minimumStock} onChange={(e) => setFormData({ ...formData, minimumStock: e.target.value })} placeholder="0" />
        </div>
        <div>
          <Label>Supplier</Label>
          <Input value={formData.supplier} onChange={(e) => setFormData({ ...formData, supplier: e.target.value })} placeholder="Supplier name" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Materials Management</h1>
          <p className="text-gray-500 mt-1">Monitor and manage construction materials</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-brand hover:bg-brand-dark text-white">
              <Plus className="h-4 w-4 mr-2" /> Add Material
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Material</DialogTitle>
              <DialogDescription>Add material to inventory</DialogDescription>
            </DialogHeader>
            <MaterialForm />
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); setFormData(emptyForm); }}>Cancel</Button>
              <Button onClick={handleAdd} className="bg-brand hover:bg-brand-dark text-white">Add Material</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Materials</p>
                <p className="text-3xl font-bold text-gray-900">{materials.length}</p>
              </div>
              <Package className="h-10 w-10 text-brand" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Low Stock Items</p>
                <p className="text-3xl font-bold text-red-600">{lowStockItems.length}</p>
              </div>
              <AlertTriangle className="h-10 w-10 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Inventory Value</p>
                <p className="text-3xl font-bold text-gray-900">{formatCurrency(materials.reduce((s, m) => s + m.totalValue, 0))}</p>
              </div>
              <div className="h-10 w-10 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-700 font-bold">$</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {lowStockItems.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-900">
              <AlertTriangle className="h-5 w-5" /> Low Stock Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {lowStockItems.map(m => (
                <div key={m.id} className="flex items-center justify-between bg-white p-3 rounded-lg">
                  <span className="font-medium text-gray-900">{m.name}</span>
                  <span className="text-sm text-red-600">Current: {m.quantity} {m.unit} (Min: {m.minimumStock})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Material Inventory</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-gray-500 py-8">Loading materials...</p>
          ) : materials.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No materials found.</p>
          ) : (
            <div className="space-y-4">
              {materials.map((material) => {
                const pct = material.minimumStock > 0 ? Math.min((material.quantity / material.minimumStock) * 100, 100) : 100;
                const statusColor = material.lowStock ? 'bg-red-100 text-red-700' : pct < 150 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700';
                const statusLabel = material.lowStock ? 'Low Stock' : pct < 150 ? 'Normal' : 'Good';
                return (
                  <div key={material.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-gray-900">{material.name}</h3>
                          <Badge className={statusColor}>{statusLabel}</Badge>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{material.category}</p>
                      </div>
                      <Dialog open={editingMaterial?.id === material.id} onOpenChange={(open) => !open && setEditingMaterial(null)}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => openEditDialog(material)}>
                            <Edit className="h-4 w-4 mr-2" /> Update
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Update Material</DialogTitle>
                            <DialogDescription>Update material information</DialogDescription>
                          </DialogHeader>
                          <MaterialForm />
                          <div className="flex justify-end gap-2 mt-4">
                            <Button variant="outline" onClick={() => { setEditingMaterial(null); setFormData(emptyForm); }}>Cancel</Button>
                            <Button onClick={handleUpdate} className="bg-brand hover:bg-brand-dark text-white">Update Material</Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                      <div>
                        <p className="text-sm text-gray-600">Quantity</p>
                        <p className="font-bold text-lg text-gray-900">{material.quantity} {material.unit}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Unit Price</p>
                        <p className="font-medium text-gray-900">{formatCurrency(material.unitPrice)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Value</p>
                        <p className="font-medium text-gray-900">{formatCurrency(material.totalValue)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Supplier</p>
                        <p className="font-medium text-gray-900">{material.supplier ?? '—'}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Stock vs Minimum ({material.minimumStock} {material.unit})</span>
                        <span className="font-medium">{pct.toFixed(0)}%</span>
                      </div>
                      <Progress value={pct} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
