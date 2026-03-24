import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const DataInput = ({
    dailySales, setDailySales,
    dailyPax, setDailyPax,
    dailyGMCourtesy, setDailyGMCourtesy,
    dailyDOCourtesy, setDailyDOCourtesy,
    dailyPresidentCourtesy, setDailyPresidentCourtesy,
    dailyRMCourtesy, setDailyRMCourtesy,
    addDay,
    isUserAdmin,
    selectedRestaurant,
    currentYearData,
    daysInMonth
}) => {
    const nextDay = currentYearData.length + 1;
    const canAddDay = !isUserAdmin && selectedRestaurant && nextDay <= daysInMonth;

    return (
        <Card className="rounded-xl shadow-md">
            <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-800">Entrada de Datos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="sales">Venta del Día ($)</Label>
                    <Input id="sales" type="number" placeholder="0.00" value={dailySales} onChange={(e) => setDailySales(e.target.value)} className="rounded-lg" disabled={!canAddDay} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="pax">Número de Pax</Label>
                    <Input id="pax" type="number" placeholder="0" value={dailyPax} onChange={(e) => setDailyPax(e.target.value)} className="rounded-lg" disabled={!canAddDay} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="gm-courtesy">Cortesía Gerente General ($)</Label>
                    <Input id="gm-courtesy" type="number" placeholder="0.00" value={dailyGMCourtesy} onChange={(e) => setDailyGMCourtesy(e.target.value)} className="rounded-lg" disabled={!canAddDay} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="do-courtesy">Cortesía Director Operativo ($)</Label>
                    <Input id="do-courtesy" type="number" placeholder="0.00" value={dailyDOCourtesy} onChange={(e) => setDailyDOCourtesy(e.target.value)} className="rounded-lg" disabled={!canAddDay} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="president-courtesy">Cortesía Presidente ($)</Label>
                    <Input id="president-courtesy" type="number" placeholder="0.00" value={dailyPresidentCourtesy} onChange={(e) => setDailyPresidentCourtesy(e.target.value)} className="rounded-lg" disabled={!canAddDay} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="rm-courtesy">Cortesía Gerente Regional ($)</Label>
                    <Input id="rm-courtesy" type="number" placeholder="0.00" value={dailyRMCourtesy} onChange={(e) => setDailyRMCourtesy(e.target.value)} className="rounded-lg" disabled={!canAddDay} />
                </div>
                <Button onClick={addDay} className="w-full bg-blue-600 hover:bg-blue-700 rounded-lg" disabled={!canAddDay}>
                    {nextDay > daysInMonth ? 'Mes Completo' : `Añadir Día ${nextDay}`}
                </Button>
            </CardContent>
        </Card>
    );
};

export default DataInput;