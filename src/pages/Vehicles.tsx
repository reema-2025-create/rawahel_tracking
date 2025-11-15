import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useVehicleStore } from "@/stores/useVehicleStore";
import { Plus, Pencil, Trash2, Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { exportVehiclesToExcel, importVehiclesFromExcel } from "@/utils/excelUtils";

export default function Vehicles() {
  const { vehicles, addVehicle, addVehicles, updateVehicle, deleteVehicle } = useVehicleStore();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    plateNumber: "",
    type: "",
    tankCapacity: "",
    standardConsumption: "",
  });

  const resetForm = () => {
    setFormData({
      plateNumber: "",
      type: "",
      tankCapacity: "",
      standardConsumption: "",
    });
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.plateNumber || !formData.type || !formData.tankCapacity || !formData.standardConsumption) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }

    const vehicleData = {
      plateNumber: formData.plateNumber,
      type: formData.type,
      tankCapacity: parseFloat(formData.tankCapacity),
      standardConsumption: parseFloat(formData.standardConsumption),
    };

    if (editingId) {
      updateVehicle(editingId, vehicleData);
      toast.success("تم تحديث المركبة بنجاح");
    } else {
      addVehicle({
        id: Date.now().toString(),
        ...vehicleData,
      });
      toast.success("تم إضافة المركبة بنجاح");
    }

    setOpen(false);
    resetForm();
  };

  const handleEdit = (vehicle: any) => {
    setFormData({
      plateNumber: vehicle.plateNumber,
      type: vehicle.type,
      tankCapacity: vehicle.tankCapacity.toString(),
      standardConsumption: vehicle.standardConsumption.toString(),
    });
    setEditingId(vehicle.id);
    setOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذه المركبة؟")) {
      deleteVehicle(id);
      toast.success("تم حذف المركبة بنجاح");
    }
  };

  const handleExport = () => {
    if (vehicles.length === 0) {
      toast.error("لا توجد بيانات للتصدير");
      return;
    }
    try {
      exportVehiclesToExcel(vehicles);
      toast.success("تم تصدير البيانات بنجاح");
    } catch (error) {
      toast.error("فشل تصدير البيانات");
    }
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      toast.info("جاري استيراد البيانات...");
      const importedVehicles = await importVehiclesFromExcel(file);
      
      const vehiclesWithIds = importedVehicles.map((vehicle, index) => ({
        id: (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
          ? crypto.randomUUID()
          : `${Date.now()}_${index}_${Math.random().toString(36).slice(2)}`,
        ...vehicle,
      }));
      
      addVehicles(vehiclesWithIds);
      
      toast.success(`تم استيراد ${vehiclesWithIds.length} مركبة بنجاح`);
    } catch (error) {
      toast.error("فشل استيراد البيانات. تأكد من صيغة الملف");
    }
    
    // إعادة تعيين input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".xlsx,.xls"
        className="hidden"
      />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">إدارة المركبات</h1>
          <p className="text-muted-foreground mt-1">
            إضافة وتعديل وحذف المركبات
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleImport}>
            <Upload className="ml-2 h-4 w-4" />
            استيراد
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="ml-2 h-4 w-4" />
            تصدير
          </Button>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="ml-2 h-4 w-4" />
                إضافة مركبة
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingId ? "تعديل المركبة" : "إضافة مركبة جديدة"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="plateNumber">رقم اللوحة</Label>
                  <Input
                    id="plateNumber"
                    value={formData.plateNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, plateNumber: e.target.value })
                    }
                    placeholder="أدخل رقم اللوحة"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">نوع المركبة</Label>
                  <Input
                    id="type"
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                    placeholder="أدخل نوع المركبة"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tankCapacity">سعة الخزان (لتر)</Label>
                  <Input
                    id="tankCapacity"
                    type="number"
                    step="0.1"
                    value={formData.tankCapacity}
                    onChange={(e) =>
                      setFormData({ ...formData, tankCapacity: e.target.value })
                    }
                    placeholder="أدخل سعة الخزان"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="standardConsumption">الاستهلاك القياسي (ل/100كم)</Label>
                  <Input
                    id="standardConsumption"
                    type="number"
                    step="0.1"
                    value={formData.standardConsumption}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        standardConsumption: e.target.value,
                      })
                    }
                    placeholder="أدخل الاستهلاك القياسي"
                  />
                </div>
                <Button type="submit" className="w-full">
                  {editingId ? "تحديث" : "إضافة"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>قائمة المركبات</CardTitle>
        </CardHeader>
        <CardContent>
          {vehicles.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              لا توجد مركبات مسجلة
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>رقم اللوحة</TableHead>
                  <TableHead>النوع</TableHead>
                  <TableHead>سعة الخزان</TableHead>
                  <TableHead>الاستهلاك القياسي</TableHead>
                  <TableHead className="text-left">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vehicles.map((vehicle) => (
                  <TableRow key={vehicle.id}>
                    <TableCell className="font-medium">
                      {vehicle.plateNumber}
                    </TableCell>
                    <TableCell>{vehicle.type}</TableCell>
                    <TableCell>{vehicle.tankCapacity} لتر</TableCell>
                    <TableCell>{vehicle.standardConsumption} ل/100كم</TableCell>
                    <TableCell className="text-left">
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(vehicle)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(vehicle.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
