import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { Save } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const { settings, updateSettings } = useSettingsStore();
  const [formData, setFormData] = useState({
    petrolPricePerLiter: settings.petrolPricePerLiter.toString(),
    dieselPricePerLiter: settings.dieselPricePerLiter.toString(),
    defaultSpeed: settings.defaultSpeed.toString(),
    currency: settings.currency,
  });

  useEffect(() => {
    setFormData({
      petrolPricePerLiter: settings.petrolPricePerLiter.toString(),
      dieselPricePerLiter: settings.dieselPricePerLiter.toString(),
      defaultSpeed: settings.defaultSpeed.toString(),
      currency: settings.currency,
    });
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.petrolPricePerLiter || !formData.dieselPricePerLiter || !formData.defaultSpeed || !formData.currency) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }

    updateSettings({
      petrolPricePerLiter: parseFloat(formData.petrolPricePerLiter),
      dieselPricePerLiter: parseFloat(formData.dieselPricePerLiter),
      defaultSpeed: parseFloat(formData.defaultSpeed),
      currency: formData.currency,
    });

    toast.success("تم حفظ الإعدادات بنجاح");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">إعدادات النظام</h1>
        <p className="text-muted-foreground mt-1">
          إدارة الإعدادات العامة للنظام
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>إعدادات الوقود</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="petrolPricePerLiter">سعر لتر البترول (بالعملة المحلية)</Label>
                <Input
                  id="petrolPricePerLiter"
                  type="number"
                  step="0.01"
                  value={formData.petrolPricePerLiter}
                  onChange={(e) =>
                    setFormData({ ...formData, petrolPricePerLiter: e.target.value })
                  }
                  placeholder="أدخل سعر لتر البترول"
                />
                <p className="text-xs text-muted-foreground">
                  السعر الافتراضي للبترول
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dieselPricePerLiter">سعر لتر الديزل (بالعملة المحلية)</Label>
                <Input
                  id="dieselPricePerLiter"
                  type="number"
                  step="0.01"
                  value={formData.dieselPricePerLiter}
                  onChange={(e) =>
                    setFormData({ ...formData, dieselPricePerLiter: e.target.value })
                  }
                  placeholder="أدخل سعر لتر الديزل"
                />
                <p className="text-xs text-muted-foreground">
                  السعر الافتراضي للديزل
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="defaultSpeed">السرعة الافتراضية (كم/ساعة)</Label>
                <Input
                  id="defaultSpeed"
                  type="number"
                  value={formData.defaultSpeed}
                  onChange={(e) =>
                    setFormData({ ...formData, defaultSpeed: e.target.value })
                  }
                  placeholder="أدخل السرعة الافتراضية"
                />
                <p className="text-xs text-muted-foreground">
                  تستخدم في حسابات الاستهلاك التقديرية
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency">العملة</Label>
                <Input
                  id="currency"
                  value={formData.currency}
                  onChange={(e) =>
                    setFormData({ ...formData, currency: e.target.value })
                  }
                  placeholder="أدخل العملة"
                />
                <p className="text-xs text-muted-foreground">
                  العملة المستخدمة في التقارير والإحصائيات
                </p>
              </div>

              <Button type="submit" className="w-full">
                <Save className="ml-2 h-4 w-4" />
                حفظ الإعدادات
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>معلومات النظام</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold text-foreground mb-2">نظام إدارة الوقود</h3>
              <p className="text-sm text-muted-foreground">
                نظام ذكي لتتبع استهلاك الوقود وإدارة المركبات
              </p>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between p-2 hover:bg-muted/30 rounded">
                <span className="text-muted-foreground">الإصدار:</span>
                <span className="font-medium">1.0.0</span>
              </div>
              <div className="flex justify-between p-2 hover:bg-muted/30 rounded">
                <span className="text-muted-foreground">تاريخ الإصدار:</span>
                <span className="font-medium">{new Date().toLocaleDateString('en-GB')}</span>
              </div>
              <div className="flex justify-between p-2 hover:bg-muted/30 rounded">
                <span className="text-muted-foreground">المطور:</span>
                <span className="font-medium">رواحل</span>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium text-foreground mb-2">الميزات الرئيسية:</h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>إدارة المركبات والسائقين</li>
                <li>تسجيل عمليات تعبئة الوقود</li>
                <li>تحليلات واحصائيات تفصيلية</li>
                <li>تقارير قابلة للطباعة</li>
                <li>استيراد وتصدير البيانات</li>
              </ul>
            </div>

            <div className="pt-4 border-t mt-4">
              <p className="text-sm text-center text-muted-foreground">
                المطورة: <span className="font-semibold text-primary">المهندسة ريما علي المصعبي</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
