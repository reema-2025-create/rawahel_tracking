import * as XLSX from 'xlsx';
import { Vehicle, Driver, FuelLog } from '@/types';

// دالة مساعدة للبحث عن قيمة في الصف بغض النظر عن المسافات الزائدة
const getRowValue = (row: any, possibleKeys: string[]): any => {
  for (const key of possibleKeys) {
    if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
      return row[key];
    }
  }
  // البحث بدون حساسية للمسافات
  const rowKeys = Object.keys(row);
  for (const possibleKey of possibleKeys) {
    const normalizedPossible = possibleKey.trim().replace(/\s+/g, ' ');
    for (const rowKey of rowKeys) {
      const normalizedRow = rowKey.trim().replace(/\s+/g, ' ');
      if (normalizedRow === normalizedPossible && row[rowKey] !== undefined && row[rowKey] !== null && row[rowKey] !== '') {
        return row[rowKey];
      }
    }
  }
  return '';
};

// تصدير المركبات إلى Excel
export const exportVehiclesToExcel = (vehicles: Vehicle[]) => {
  const worksheet = XLSX.utils.json_to_sheet(
    vehicles.map(v => ({
      'رقم اللوحة': v.plateNumber,
      'نوع المركبة': v.type,
      'سعة الخزان (لتر)': v.tankCapacity,
      'الاستهلاك القياسي (ل/100كم)': v.standardConsumption,
    }))
  );
  
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'المركبات');
  XLSX.writeFile(workbook, `المركبات_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// استيراد المركبات من Excel
export const importVehiclesFromExcel = (file: File): Promise<Omit<Vehicle, 'id'>[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        const vehicles = jsonData.map((row: any) => {
          const plateNumber = getRowValue(row, ['رقم اللوحة', 'رقم اللوحة ', ' رقم اللوحة']);
          const type = getRowValue(row, ['نوع المركبة', 'نوع المركبة ', ' نوع المركبة', 'النوع']);
          const tankCapacity = getRowValue(row, ['سعة الخزان (لتر)', 'سعة الخزان', 'سعة الخزان (لتر) ']);
          const standardConsumption = getRowValue(row, ['الاستهلاك القياسي (ل/100كم)', 'الاستهلاك القياسي', 'الاستهلاك القياسي (ل/100كم) ']);
          
          return {
            plateNumber: plateNumber || '',
            type: type || '',
            tankCapacity: Number(tankCapacity) || 0,
            standardConsumption: Number(standardConsumption) || 0,
          };
        });
        
        resolve(vehicles);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('فشل قراءة الملف'));
    reader.readAsBinaryString(file);
  });
};

// تصدير السائقين إلى Excel
export const exportDriversToExcel = (drivers: Driver[]) => {
  const worksheet = XLSX.utils.json_to_sheet(
    drivers.map(d => ({
      'الاسم': d.name,
      'رقم الجوال': d.phoneNumber,
      'ملاحظات': d.notes || '',
    }))
  );
  
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'السائقين');
  XLSX.writeFile(workbook, `السائقين_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// استيراد السائقين من Excel
export const importDriversFromExcel = (file: File): Promise<Omit<Driver, 'id'>[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        const drivers = jsonData.map((row: any) => {
          const name = getRowValue(row, ['الاسم', 'الاسم ', ' الاسم', 'اسم السائق', 'الاسم الكامل']);
          const phoneNumber = getRowValue(row, ['رقم الجوال', 'رقم الجوال ', ' رقم الجوال', 'الجوال', 'رقم الهاتف']);
          const notes = getRowValue(row, ['ملاحظات', 'ملاحظات ', ' ملاحظات']);
          
          return {
            name: name || '',
            phoneNumber: phoneNumber || '',
            notes: notes || '',
          };
        });
        
        resolve(drivers);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('فشل قراءة الملف'));
    reader.readAsBinaryString(file);
  });
};

// تصدير سجلات الوقود إلى Excel
export const exportFuelLogsToExcel = (
  fuelLogs: FuelLog[],
  vehicles: Vehicle[],
  drivers: Driver[]
) => {
  const worksheet = XLSX.utils.json_to_sheet(
    fuelLogs.map(log => {
      const vehicle = vehicles.find(v => v.id === log.vehicleId);
      const driver = drivers.find(d => d.id === log.driverId);
      
      return {
        'التاريخ': new Date(log.date).toLocaleDateString('en-GB'),
        'رقم المركبة': vehicle?.plateNumber || '',
        'السائق': driver?.name || '',
        'نوع الوقود': log.fuelType,
        'رقم الفاتورة': log.invoiceNumber,
        'قراءة العداد': log.odometerReading,
        'المسافة (كم)': log.distance || 0,
        'كمية الوقود (لتر)': log.fuelAmount,
        'معدل الاستهلاك (ل/100كم)': log.consumption ? log.consumption.toFixed(2) : '',
        'المبلغ الإجمالي': log.totalPrice,
      };
    })
  );
  
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'سجلات الوقود');
  XLSX.writeFile(workbook, `سجلات_الوقود_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// استيراد سجلات الوقود من Excel
export const importFuelLogsFromExcel = (
  file: File,
  vehicles: Vehicle[],
  drivers: Driver[]
): Promise<Omit<FuelLog, 'id'>[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        const fuelLogs = jsonData.map((row: any) => {
          // إيجاد المركبة بناءً على رقم اللوحة
          const plateNumber = getRowValue(row, ['رقم المركبة', 'رقم المركبة ', ' رقم المركبة', 'رقم اللوحة']);
          const vehicle = vehicles.find(v => v.plateNumber === plateNumber);
          
          // إيجاد السائق بناءً على الاسم
          const driverName = getRowValue(row, ['السائق', 'السائق ', ' السائق', 'اسم السائق']);
          const driver = drivers.find(d => d.name === driverName);
          
          // تحويل التاريخ من صيغة DD/MM/YYYY إلى YYYY-MM-DD
          const dateValue = getRowValue(row, ['التاريخ', 'التاريخ ', ' التاريخ']);
          const dateParts = dateValue?.toString().split('/');
          const date = dateParts 
            ? `${dateParts[2]}-${dateParts[1].padStart(2, '0')}-${dateParts[0].padStart(2, '0')}`
            : new Date().toISOString().split('T')[0];
          
          const fuelType = getRowValue(row, ['نوع الوقود', 'نوع الوقود ', ' نوع الوقود']);
          const invoiceNumber = getRowValue(row, ['رقم الفاتورة', 'رقم الفاتورة ', ' رقم الفاتورة', 'الفاتورة']);
          const odometerReading = getRowValue(row, ['قراءة العداد', 'قراءة العداد ', ' قراءة العداد', 'العداد']);
          const fuelAmount = getRowValue(row, ['كمية الوقود (لتر)', 'كمية الوقود', 'الكمية']);
          const totalPrice = getRowValue(row, ['المبلغ الإجمالي', 'المبلغ', 'السعر']);
          const distance = getRowValue(row, ['المسافة (كم)', 'المسافة']);
          const consumption = getRowValue(row, ['معدل الاستهلاك (ل/100كم)', 'معدل الاستهلاك', 'الاستهلاك']);
          
          return {
            date,
            vehicleId: vehicle?.id || '',
            driverId: driver?.id || '',
            fuelType: fuelType === 'ديزل' ? 'ديزل' : 'بترول' as 'بترول' | 'ديزل',
            invoiceNumber: invoiceNumber || '',
            odometerReading: Number(odometerReading) || 0,
            fuelAmount: Number(fuelAmount) || 0,
            totalPrice: Number(totalPrice) || 0,
            distance: Number(distance) || 0,
            consumption: Number(consumption) || 0,
          };
        });
        
        resolve(fuelLogs);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('فشل قراءة الملف'));
    reader.readAsBinaryString(file);
  });
};
