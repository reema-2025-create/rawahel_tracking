import { useState, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFuelLogStore } from "@/stores/useFuelLogStore";
import { useVehicleStore } from "@/stores/useVehicleStore";
import { useDriverStore } from "@/stores/useDriverStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { FileText, Printer } from "lucide-react";
import logo from "@/assets/logo.png";

export default function Reports() {
  const fuelLogs = useFuelLogStore((state) => state.fuelLogs);
  const vehicles = useVehicleStore((state) => state.vehicles);
  const drivers = useDriverStore((state) => state.drivers);
  const settings = useSettingsStore((state) => state.settings);
  const reportRef = useRef<HTMLDivElement>(null);

  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    vehicleId: "all",
  });

  const filteredLogs = useMemo(() => {
    let logs = [...fuelLogs];

    if (filters.startDate) {
      logs = logs.filter(log => new Date(log.date) >= new Date(filters.startDate));
    }
    if (filters.endDate) {
      logs = logs.filter(log => new Date(log.date) <= new Date(filters.endDate));
    }
    if (filters.vehicleId && filters.vehicleId !== "all") {
      logs = logs.filter(log => log.vehicleId === filters.vehicleId);
    }

    return logs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [fuelLogs, filters]);

  const reportData = useMemo(() => {
    const grouped = filteredLogs.reduce((acc, log) => {
      const vehicleId = log.vehicleId;
      if (!acc[vehicleId]) {
        acc[vehicleId] = {
          logs: [],
          totalAmount: 0,
          totalCost: 0,
        };
      }
      acc[vehicleId].logs.push(log);
      acc[vehicleId].totalAmount += log.fuelAmount;
      acc[vehicleId].totalCost += log.totalPrice;
      return acc;
    }, {} as Record<string, { logs: any[]; totalAmount: number; totalCost: number }>);

    return Object.entries(grouped).map(([vehicleId, data]) => ({
      vehicleId,
      vehicle: vehicles.find(v => v.id === vehicleId),
      ...data,
    }));
  }, [filteredLogs, vehicles]);

  const grandTotal = useMemo(() => {
    return reportData.reduce((sum, item) => sum + item.totalCost, 0);
  }, [reportData]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-foreground">التقارير</h1>
          <p className="text-muted-foreground mt-1">
            عرض وطباعة تقارير استهلاك الوقود
          </p>
        </div>
        <Button onClick={handlePrint}>
          <Printer className="ml-2 h-4 w-4" />
          طباعة التقرير
        </Button>
      </div>

      <Card className="shadow-card print:hidden">
        <CardHeader>
          <CardTitle>فلترة التقرير</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">من تاريخ</Label>
              <Input
                id="startDate"
                type="date"
                value={filters.startDate}
                onChange={(e) =>
                  setFilters({ ...filters, startDate: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">إلى تاريخ</Label>
              <Input
                id="endDate"
                type="date"
                value={filters.endDate}
                onChange={(e) =>
                  setFilters({ ...filters, endDate: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vehicleId">المركبة</Label>
              <Select
                value={filters.vehicleId}
                onValueChange={(value) =>
                  setFilters({ ...filters, vehicleId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="جميع المركبات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع المركبات</SelectItem>
                  {vehicles.map((vehicle) => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {vehicle.plateNumber} - {vehicle.type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div ref={reportRef} className="bg-white p-8 rounded-lg shadow-card print:shadow-none">
        <div className="text-center mb-6 border-b pb-4">
          <img src={logo} alt="رواحل" className="h-16 mx-auto mb-3" />
          <h2 className="text-2xl font-bold text-secondary">
            تقرير استهلاك الوقود
          </h2>
          {(filters.startDate || filters.endDate) && (
            <p className="text-sm text-muted-foreground mt-2">
              من {filters.startDate ? new Date(filters.startDate).toLocaleDateString('en-GB') : 'البداية'} 
              {' '}إلى{' '}
              {filters.endDate ? new Date(filters.endDate).toLocaleDateString('en-GB') : 'الآن'}
            </p>
          )}
        </div>

        {reportData.map((vehicleData) => (
          <div key={vehicleData.vehicleId} className="mb-8">
            <div className="bg-muted/30 p-3 mb-3 rounded">
              <h3 className="text-lg font-semibold text-secondary">
                المركبة: {vehicleData.vehicle?.plateNumber} - {vehicleData.vehicle?.type}
              </h3>
            </div>

            <table className="w-full text-sm border-collapse mb-4">
              <thead>
                <tr className="bg-secondary text-white print:bg-gray-200 print:text-black">
                  <th className="border border-border p-2 text-right">التاريخ</th>
                  <th className="border border-border p-2 text-right">رقم الفاتورة</th>
                  <th className="border border-border p-2 text-right">السائق</th>
                  <th className="border border-border p-2 text-right">نوع الوقود</th>
                  <th className="border border-border p-2 text-right">قراءة العداد</th>
                  <th className="border border-border p-2 text-right">المسافة</th>
                  <th className="border border-border p-2 text-right">اللترات</th>
                  <th className="border border-border p-2 text-right">المبلغ</th>
                </tr>
              </thead>
              <tbody>
                {vehicleData.logs.map((log) => {
                  const driver = drivers.find(d => d.id === log.driverId);
                  return (
                    <tr key={log.id} className="hover:bg-muted/20">
                      <td className="border border-border p-2">
                        {new Date(log.date).toLocaleDateString('en-GB')}
                      </td>
                      <td className="border border-border p-2">{log.invoiceNumber || '-'}</td>
                      <td className="border border-border p-2">{driver?.name || '-'}</td>
                      <td className="border border-border p-2">{log.fuelType}</td>
                      <td className="border border-border p-2">{log.odometerReading}</td>
                      <td className="border border-border p-2">
                        {log.distance ? `${log.distance} كم` : '-'}
                      </td>
                      <td className="border border-border p-2">{log.fuelAmount}</td>
                      <td className="border border-border p-2 font-medium">
                        {log.totalPrice.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-primary/10 font-bold">
                  <td colSpan={7} className="border border-border p-2 text-right">
                    مجموع {vehicleData.vehicle?.plateNumber}:
                  </td>
                  <td className="border border-border p-2 text-primary">
                    {vehicleData.totalCost.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ))}

        {reportData.length > 0 && (
          <div className="border-t-2 border-secondary pt-4 mt-6">
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-secondary">
                المجموع الكلي:
              </span>
              <span className="text-2xl font-bold text-primary">
                {grandTotal.toFixed(2)} {settings.currency}
              </span>
            </div>
          </div>
        )}

        {filteredLogs.length === 0 && (
          <p className="text-center text-muted-foreground py-8">
            لا توجد بيانات للفترة المحددة
          </p>
        )}

        <div className="text-center text-xs text-muted-foreground mt-8 pt-4 border-t">
          <p>تاريخ الطباعة: {new Date().toLocaleDateString('en-GB')}</p>
        </div>
      </div>
    </div>
  );
}
