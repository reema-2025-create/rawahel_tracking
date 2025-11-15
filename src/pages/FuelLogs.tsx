import { useState, useMemo, useRef, useEffect } from "react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFuelLogStore } from "@/stores/useFuelLogStore";
import { useVehicleStore } from "@/stores/useVehicleStore";
import { useDriverStore } from "@/stores/useDriverStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { Plus, Pencil, Trash2, Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { exportFuelLogsToExcel, importFuelLogsFromExcel } from "@/utils/excelUtils";

export default function FuelLogs() {
  const { fuelLogs, addFuelLog, addFuelLogs, updateFuelLog, deleteFuelLog, isInvoiceNumberExists } = useFuelLogStore();
  const vehicles = useVehicleStore((state) => state.vehicles);
  const drivers = useDriverStore((state) => state.drivers);
  const { settings } = useSettingsStore();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    vehicleId: "",
    driverId: "",
    fuelType: "بترول" as "بترول" | "ديزل",
    invoiceNumber: "",
    odometerReading: "",
    fuelAmount: "",
    totalPrice: "",
  });

  const resetForm = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      vehicleId: "",
      driverId: "",
      fuelType: "بترول",
      invoiceNumber: "",
      odometerReading: "",
      fuelAmount: "",
      totalPrice: "",
    });
    setEditingId(null);
  };

  // حساب السعر الإجمالي تلقائياً
  useEffect(() => {
    if (formData.fuelAmount && parseFloat(formData.fuelAmount) > 0) {
      const pricePerLiter = formData.fuelType === "بترول" 
        ? settings.petrolPricePerLiter 
        : settings.dieselPricePerLiter;
      const total = parseFloat(formData.fuelAmount) * pricePerLiter;
      setFormData(prev => ({ ...prev, totalPrice: total.toFixed(2) }));
    }
  }, [formData.fuelAmount, formData.fuelType, settings.petrolPricePerLiter, settings.dieselPricePerLiter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.vehicleId || !formData.driverId || !formData.invoiceNumber || !formData.odometerReading || !formData.fuelAmount || !formData.totalPrice) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }

    // التحقق من عدم تكرار رقم الفاتورة
    if (isInvoiceNumberExists(formData.invoiceNumber.trim(), editingId || undefined)) {
      toast.error("رقم الفاتورة موجود مسبقاً");
      return;
    }

    // حساب المسافة والاستهلاك
    const vehicleLogs = fuelLogs
      .filter(log => log.vehicleId === formData.vehicleId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    const previousLog = vehicleLogs[0];
    const currentReading = parseFloat(formData.odometerReading);
    const distance = previousLog ? currentReading - previousLog.odometerReading : 0;
    const consumption = distance > 0 ? (parseFloat(formData.fuelAmount) / distance) * 100 : 0;

    const logData = {
      date: formData.date,
      vehicleId: formData.vehicleId,
      driverId: formData.driverId,
      fuelType: formData.fuelType,
      invoiceNumber: formData.invoiceNumber.trim(),
      odometerReading: currentReading,
      fuelAmount: parseFloat(formData.fuelAmount),
      totalPrice: parseFloat(formData.totalPrice),
      distance,
      consumption,
    };

    if (editingId) {
      updateFuelLog(editingId, logData);
      toast.success("تم تحديث سجل الوقود بنجاح");
    } else {
      addFuelLog({
        id: Date.now().toString(),
        ...logData,
      });
      toast.success("تم إضافة سجل الوقود بنجاح");
    }

    setOpen(false);
    resetForm();
  };

  const handleEdit = (log: any) => {
    setFormData({
      date: log.date,
      vehicleId: log.vehicleId,
      driverId: log.driverId,
      fuelType: log.fuelType,
      invoiceNumber: log.invoiceNumber || "",
      odometerReading: log.odometerReading.toString(),
      fuelAmount: log.fuelAmount.toString(),
      totalPrice: log.totalPrice.toString(),
    });
    setEditingId(log.id);
    setOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا السجل؟")) {
      deleteFuelLog(id);
      toast.success("تم حذف السجل بنجاح");
    }
  };

  const handleExport = () => {
    if (fuelLogs.length === 0) {
      toast.error("لا توجد بيانات للتصدير");
      return;
    }
    try {
      exportFuelLogsToExcel(fuelLogs, vehicles, drivers);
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
      const importedLogs = await importFuelLogsFromExcel(file, vehicles, drivers);
      
      const validLogs = importedLogs
        .filter(log => log.vehicleId && log.driverId)
        .map((log, index) => ({
          id: (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
            ? crypto.randomUUID()
            : `${Date.now()}_${index}_${Math.random().toString(36).slice(2)}`,
          ...log,
        }));
      
      if (validLogs.length > 0) {
        addFuelLogs(validLogs);
        toast.success(`تم استيراد ${validLogs.length} سجل بنجاح`);
      } else {
        toast.info("لم يتم العثور على سجلات صالحة للاستيراد");
      }
    } catch (error) {
      toast.error("فشل استيراد البيانات. تأكد من صيغة الملف");
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const sortedLogs = useMemo(() => {
    return [...fuelLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [fuelLogs]);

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
          <h1 className="text-3xl font-bold text-foreground">سجلات الوقود</h1>
          <p className="text-muted-foreground mt-1">
            تسجيل وإدارة عمليات تعبئة الوقود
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
                إضافة تعبئة
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? "تعديل سجل الوقود" : "إضافة تعبئة جديدة"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">التاريخ</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vehicleId">رقم المركبة</Label>
                    <Select
                      value={formData.vehicleId}
                      onValueChange={(value) =>
                        setFormData({ ...formData, vehicleId: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر المركبة" />
                      </SelectTrigger>
                      <SelectContent>
                        {vehicles.map((vehicle) => (
                          <SelectItem key={vehicle.id} value={vehicle.id}>
                            {vehicle.plateNumber} - {vehicle.type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="driverId">السائق</Label>
                    <Select
                      value={formData.driverId}
                      onValueChange={(value) =>
                        setFormData({ ...formData, driverId: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر السائق" />
                      </SelectTrigger>
                      <SelectContent>
                        {drivers.map((driver) => (
                          <SelectItem key={driver.id} value={driver.id}>
                            {driver.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fuelType">نوع الوقود</Label>
                    <Select
                      value={formData.fuelType}
                      onValueChange={(value: any) =>
                        setFormData({ ...formData, fuelType: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="بترول">بترول</SelectItem>
                        <SelectItem value="ديزل">ديزل</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invoiceNumber">رقم الفاتورة</Label>
                    <Input
                      id="invoiceNumber"
                      type="text"
                      value={formData.invoiceNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, invoiceNumber: e.target.value })
                      }
                      placeholder="أدخل رقم الفاتورة"
                      maxLength={50}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="odometerReading">قراءة العداد</Label>
                    <Input
                      id="odometerReading"
                      type="number"
                      value={formData.odometerReading}
                      onChange={(e) =>
                        setFormData({ ...formData, odometerReading: e.target.value })
                      }
                      placeholder="أدخل قراءة العداد"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fuelAmount">كمية الوقود (لتر)</Label>
                    <Input
                      id="fuelAmount"
                      type="number"
                      step="0.01"
                      value={formData.fuelAmount}
                      onChange={(e) =>
                        setFormData({ ...formData, fuelAmount: e.target.value })
                      }
                      placeholder="أدخل الكمية"
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="totalPrice">السعر الإجمالي (يُحسب تلقائياً)</Label>
                    <Input
                      id="totalPrice"
                      type="number"
                      step="0.01"
                      value={formData.totalPrice}
                      readOnly
                      className="bg-muted"
                      placeholder="سيتم الحساب تلقائياً"
                    />
                  </div>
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
          <CardTitle>سجلات التعبئة</CardTitle>
        </CardHeader>
        <CardContent>
          {sortedLogs.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              لا توجد سجلات تعبئة
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>المركبة</TableHead>
                    <TableHead>السائق</TableHead>
                    <TableHead>نوع الوقود</TableHead>
                    <TableHead>رقم الفاتورة</TableHead>
                    <TableHead>قراءة العداد</TableHead>
                    <TableHead>المسافة</TableHead>
                    <TableHead>اللترات</TableHead>
                    <TableHead>المعدل</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead className="text-left">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedLogs.map((log) => {
                    const vehicle = vehicles.find(v => v.id === log.vehicleId);
                    const driver = drivers.find(d => d.id === log.driverId);
                    return (
                      <TableRow key={log.id}>
                        <TableCell>
                          {new Date(log.date).toLocaleDateString('en-GB')}
                        </TableCell>
                        <TableCell className="font-medium">
                          {vehicle?.plateNumber || '-'}
                        </TableCell>
                        <TableCell>{driver?.name || '-'}</TableCell>
                        <TableCell>{log.fuelType}</TableCell>
                        <TableCell className="font-medium">{log.invoiceNumber}</TableCell>
                        <TableCell>{log.odometerReading}</TableCell>
                        <TableCell>{log.distance ? `${log.distance} كم` : '-'}</TableCell>
                        <TableCell>{log.fuelAmount} لتر</TableCell>
                        <TableCell>
                          {log.consumption ? `${log.consumption.toFixed(2)} ل/100كم` : '-'}
                        </TableCell>
                        <TableCell>{log.totalPrice}</TableCell>
                        <TableCell className="text-left">
                          <div className="flex gap-2 justify-end">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(log)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(log.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
