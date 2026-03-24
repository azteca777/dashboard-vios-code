import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

const months = [
  { value: 1, label: 'Enero' }, { value: 2, label: 'Febrero' }, { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' }, { value: 5, label: 'Mayo' }, { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' }, { value: 8, label: 'Agosto' }, { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' }, { value: 11, label: 'Noviembre' }, { value: 12, label: 'Diciembre' }
];

const years = [2025, 2026];

const DateSelector = ({ selectedDate, onDateChange }) => {
  return (
    <div className="flex items-center gap-4">
      <div>
        <Label htmlFor="month-select" className="text-sm font-medium text-slate-600">Mes</Label>
        <Select
          id="month-select"
          value={selectedDate.month.toString()}
          onValueChange={(value) => onDateChange({ ...selectedDate, month: parseInt(value) })}
        >
          <SelectTrigger className="w-36 bg-white rounded-lg">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {months.map(m => <SelectItem key={m.value} value={m.value.toString()}>{m.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="year-select" className="text-sm font-medium text-slate-600">Año</Label>
        <Select
          id="year-select"
          value={selectedDate.year.toString()}
          onValueChange={(value) => onDateChange({ ...selectedDate, year: parseInt(value) })}
        >
          <SelectTrigger className="w-28 bg-white rounded-lg">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default DateSelector;