import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit } from 'lucide-react';

const formatCurrency = (amount) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

const DailyBreakdown = ({ currentYearData, previousYearData, selectedDay, handleEditClick, daysInMonth, isUserAdmin }) => {
    return (
        <Card className="rounded-xl shadow-md">
            <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-800">Desglose Diario</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="max-h-96 overflow-y-auto">
                    <table className="w-full text-sm">
                        <thead className="sticky top-0 bg-white">
                            <tr className="border-b">
                                <th className="text-left py-2 font-medium text-slate-600">Día</th>
                                <th className="text-right py-2 font-medium text-slate-600">Actual</th>
                                <th className="text-right py-2 font-medium text-slate-600">Anterior</th>
                                <th className="text-right py-2 font-medium text-slate-600">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Array.from({ length: daysInMonth }, (_, i) => {
                                const day = i + 1;
                                const currentDay = currentYearData.find(d => d.day === day);
                                const previousDay = previousYearData.find(d => d.day === day);
                                const isSelected = selectedDay !== 'total' && parseInt(selectedDay) === day;
                                return (
                                    <tr key={day} className={`border-b border-slate-100 ${isSelected ? 'bg-blue-100' : ''}`}>
                                        <td className={`py-2 text-slate-800 font-medium ${isSelected ? 'text-blue-800' : ''}`}>{day}</td>
                                        <td className="py-2 text-right text-slate-800">{currentDay ? formatCurrency(currentDay.sales) : '-'}</td>
                                        <td className="py-2 text-right text-slate-500">{previousDay ? formatCurrency(previousDay.sales) : '-'}</td>
                                        <td className="py-2 text-right">
                                            {currentDay && !isUserAdmin && (
                                                <Button variant="ghost" size="icon" onClick={() => handleEditClick(currentDay)}>
                                                    <Edit className="h-4 w-4 text-blue-600" />
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
};

export default DailyBreakdown;