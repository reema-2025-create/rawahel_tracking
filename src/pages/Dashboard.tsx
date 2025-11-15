import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useVehicleStore } from "@/stores/useVehicleStore";
import { useDriverStore } from "@/stores/useDriverStore";
import { useFuelLogStore } from "@/stores/useFuelLogStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { Car, Users, Droplet, TrendingUp } from "lucide-react";
import { useMemo } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
  const vehicles = useVehicleStore((state) => state.vehicles);
  const drivers = useDriverStore((state) => state.drivers);
  const fuelLogs = useFuelLogStore((state) => state.fuelLogs);
  const settings = useSettingsStore((state) => state.settings);

  const stats = useMemo(() => {
    const totalFuel = fuelLogs.reduce((sum, log) => sum + log.fuelAmount, 0);
    const totalCost = fuelLogs.reduce((sum, log) => sum + log.totalPrice, 0);
    const avgConsumption = fuelLogs.length > 0
      ? fuelLogs.reduce((sum, log) => sum + (log.consumption || 0), 0) / fuelLogs.length
      : 0;

    return {
      totalVehicles: vehicles.length,
      totalDrivers: drivers.length,
      totalFuel: totalFuel.toFixed(2),
      totalCost: totalCost.toFixed(2),
      avgConsumption: avgConsumption.toFixed(2),
    };
  }, [vehicles, drivers, fuelLogs]);

  const recentLogs = useMemo(() => {
    return [...fuelLogs]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [fuelLogs]);

  const chartData = useMemo(() => {
    const grouped = fuelLogs.reduce((acc, log) => {
      const month = new Date(log.date).toLocaleDateString('ar-SA', { month: 'short', year: 'numeric' });
      if (!acc[month]) {
        acc[month] = { month, fuel: 0, cost: 0 };
      }
      acc[month].fuel += log.fuelAmount;
      acc[month].cost += log.totalPrice;
      return acc;
    }, {} as Record<string, { month: string; fuel: number; cost: number }>);

    return Object.values(grouped).slice(-6);
  }, [fuelLogs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">لوحة التحكم</h1>
        <p className="text-muted-foreground mt-1">
          مرحباً بك في نظام إدارة الوقود
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="إجمالي المركبات"
          value={stats.totalVehicles}
          icon={Car}
        />
        <StatCard
          title="إجمالي السائقين"
          value={stats.totalDrivers}
          icon={Users}
        />
        <StatCard
          title="إجمالي الوقود"
          value={`${stats.totalFuel} لتر`}
          icon={Droplet}
        />
        <StatCard
          title="إجمالي التكلفة"
          value={`${stats.totalCost} ${settings.currency}`}
          icon={TrendingUp}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>استهلاك الوقود الشهري</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="fuel"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  name="اللترات"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>التكلفة الشهرية</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="cost"
                  fill="hsl(var(--secondary))"
                  name={`التكلفة (${settings.currency})`}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>أحدث عمليات التعبئة</CardTitle>
        </CardHeader>
        <CardContent>
          {recentLogs.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              لا توجد عمليات تعبئة بعد
            </p>
          ) : (
            <div className="space-y-3">
              {recentLogs.map((log) => {
                const vehicle = vehicles.find(v => v.id === log.vehicleId);
                const driver = drivers.find(d => d.id === log.driverId);
                return (
                  <div
                    key={log.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <div>
                      <p className="font-medium text-foreground">
                        {vehicle?.plateNumber || 'مركبة محذوفة'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {driver?.name || 'سائق محذوف'} • {new Date(log.date).toLocaleDateString('en-GB')}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-foreground">
                        {log.fuelAmount} لتر
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {log.totalPrice} {settings.currency}
                      </p>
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
