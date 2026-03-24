import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { LogOut, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import SalesChart from '@/components/SalesChart';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import DateSelector from '@/components/DateSelector';
import KPICards from '@/components/Dashboard/KPICards';
import DataInput from '@/components/Dashboard/DataInput';
import DailyBreakdown from '@/components/Dashboard/DailyBreakdown';
import EditDayDialog from '@/components/Dashboard/EditDayDialog';

const DIR_OP_LIMITS = {
    1: 10000, 2: 3000, 3: 7500, 4: 7500, 5: 7500, 6: 15000, 7: 7500, 
    8: 10000, 9: 3000, 10: 7500, 11: 7500, 12: 10000, 13: 7500, 14: 7500,
};

const getDaysInMonth = (year, month) => new Date(year, month, 0).getDate();

const formatCurrency = (amount) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

function Dashboard({ restaurant: selectedRestaurant, onBack, isUserAdmin }) {
    const { toast } = useToast();
    const { signOut } = useAuth();
    const [currentYearData, setCurrentYearData] = useState([]);
    const [previousYearData, setPreviousYearData] = useState([]);
    const [dailySales, setDailySales] = useState('');
    const [dailyPax, setDailyPax] = useState('');
    const [dailyGMCourtesy, setDailyGMCourtesy] = useState('');
    const [dailyDOCourtesy, setDailyDOCourtesy] = useState('');
    const [dailyPresidentCourtesy, setDailyPresidentCourtesy] = useState('');
    const [dailyRMCourtesy, setDailyRMCourtesy] = useState('');
    const [selectedDay, setSelectedDay] = useState('total');
    const [loading, setLoading] = useState(true);
    const [editingDay, setEditingDay] = useState(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [captainCount, setCaptainCount] = useState(1);
    const [waiterCount, setWaiterCount] = useState(1);
    const [savedCaptainCount, setSavedCaptainCount] = useState(1);
    const [savedWaiterCount, setSavedWaiterCount] = useState(1);
    const [restaurantCourtesies, setRestaurantCourtesies] = useState([]);
    const [selectedDate, setSelectedDate] = useState(() => {
        const today = new Date();
        return { month: today.getMonth() + 1, year: today.getFullYear() };
    });

    const daysInMonth = useMemo(() => getDaysInMonth(selectedDate.year, selectedDate.month), [selectedDate]);

    const salesGoal = useMemo(() => selectedRestaurant?.monthly_goal || 0, [selectedRestaurant]);
    const avgCheckGoal = useMemo(() => selectedRestaurant?.avg_check_goal || 0, [selectedRestaurant]);

    const handleUpdateCounts = async () => {
        if (!selectedRestaurant) return;
        try {
            const { error } = await supabase
                .from('employee_settings')
                .upsert({ restaurant_id: selectedRestaurant.id, captains: captainCount, waiters: waiterCount }, { onConflict: 'restaurant_id' });
            if (error) throw error;
            setSavedCaptainCount(captainCount);
            setSavedWaiterCount(waiterCount);
            toast({ title: "¡Éxito!", description: "Número de capitanes y meseros actualizado." });
        } catch (error) {
            toast({ variant: "destructive", title: "Error al guardar", description: "No se pudo actualizar la configuración. " + error.message });
        }
    };

    const fetchData = useCallback(async () => {
        if (!selectedRestaurant) return;
        setLoading(true);
        try {
            const salesPromise = supabase.from('sales_data').select('id, day, sales, pax')
                .eq('restaurant_id', selectedRestaurant.id)
                .eq('month', selectedDate.month)
                .eq('year', selectedDate.year)
                .order('day', { ascending: true });

            const prevYearSalesPromise = supabase.from('sales_data_previous_year').select('day, sales, pax')
                .eq('restaurant_id', selectedRestaurant.id)
                .eq('month', selectedDate.month)
                .eq('year', selectedDate.year)
                .order('day', { ascending: true });

            const settingsPromise = supabase.from('employee_settings').select('captains, waiters')
                .eq('restaurant_id', selectedRestaurant.id).limit(1);

            const courtesiesPromise = supabase.from('courtesies').select('*')
                .eq('restaurant_id', selectedRestaurant.id)
                .eq('month', selectedDate.month)
                .eq('year', selectedDate.year);

            const [{ data: salesData, error: salesError }, { data: prevYearData, error: prevYearError }, { data: settingsData, error: settingsError }, { data: courtesies, error: courtesiesError }] = await Promise.all([salesPromise, prevYearSalesPromise, settingsPromise, courtesiesPromise]);

            if (salesError) throw salesError;
            if (prevYearError) console.warn("Could not fetch previous year data, will use fallback if available.");
            if (settingsError) throw settingsError;
            if (courtesiesError) throw courtesiesError;

            setCurrentYearData(salesData || []);
            setPreviousYearData(prevYearData || []);
            setRestaurantCourtesies(courtesies || []);
            setSelectedDay('total');

            if (settingsData && settingsData.length > 0) {
                const settings = settingsData[0];
                setCaptainCount(settings.captains);
                setWaiterCount(settings.waiters);
                setSavedCaptainCount(settings.captains);
                setSavedWaiterCount(settings.waiters);
            } else {
                setCaptainCount(1); setWaiterCount(1); setSavedCaptainCount(1); setSavedWaiterCount(1);
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error al cargar datos", description: "No se pudieron obtener los datos. " + error.message });
        } finally {
            setLoading(false);
        }
    }, [toast, selectedRestaurant, selectedDate]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const totalCurrentSales = useMemo(() => currentYearData.reduce((sum, day) => sum + day.sales, 0), [currentYearData]);
    const totalCurrentPax = useMemo(() => currentYearData.reduce((sum, day) => sum + day.pax, 0), [currentYearData]);
    const totalCurrentAvgCheck = useMemo(() => totalCurrentPax > 0 ? totalCurrentSales / totalCurrentPax : 0, [totalCurrentSales, totalCurrentPax]);

    const requiredDailySale = useMemo(() => {
        const remainingDays = daysInMonth - currentYearData.length;
        if (remainingDays <= 0) return 0;
        const remainingSales = salesGoal - totalCurrentSales;
        return remainingSales > 0 ? remainingSales / remainingDays : 0;
    }, [currentYearData, salesGoal, totalCurrentSales, daysInMonth]);

    const addDay = async () => {
        if (isUserAdmin || !selectedRestaurant) return;
        const sales = parseFloat(dailySales);
        const pax = parseInt(dailyPax, 10);
        const gmCourtesy = parseFloat(dailyGMCourtesy) || 0;
        const doCourtesy = parseFloat(dailyDOCourtesy) || 0;
        const presidentCourtesy = parseFloat(dailyPresidentCourtesy) || 0;
        const rmCourtesy = parseFloat(dailyRMCourtesy) || 0;

        if (isNaN(sales) || isNaN(pax) || sales < 0 || pax < 0) {
            toast({ variant: "destructive", title: "Datos inválidos", description: "Venta y Pax deben ser números positivos." });
            return;
        }

        const nextDay = currentYearData.length + 1;
        if (nextDay > daysInMonth) {
            toast({ variant: "destructive", title: "Mes completo", description: `Ya se han registrado los ${daysInMonth} días.` });
            return;
        }

        try {
            const { error: salesError } = await supabase.from('sales_data').insert({
                restaurant_id: selectedRestaurant.id, day: nextDay, sales, pax, month: selectedDate.month, year: selectedDate.year,
            });
            if (salesError) throw salesError;

            const { error: prevYearError } = await supabase.from('sales_data_previous_year').upsert({
                restaurant_id: selectedRestaurant.id,
                day: nextDay,
                sales: sales,
                pax: pax,
                month: selectedDate.month,
                year: selectedDate.year + 1,
            }, { onConflict: 'restaurant_id,day,month,year' });
            if (prevYearError) throw prevYearError;

            if (gmCourtesy > 0 || doCourtesy > 0 || presidentCourtesy > 0 || rmCourtesy > 0) {
                await supabase.from('courtesies').insert({
                    restaurant_id: selectedRestaurant.id, day: nextDay, general_manager_courtesy: gmCourtesy,
                    operations_director_courtesy: doCourtesy, president_courtesy: presidentCourtesy,
                    regional_manager_courtesy: rmCourtesy,
                    month: selectedDate.month, year: selectedDate.year,
                });
            }

            toast({ title: "¡Éxito!", description: `Día ${nextDay} añadido correctamente.` });
            setDailySales(''); setDailyPax(''); setDailyGMCourtesy(''); setDailyDOCourtesy(''); setDailyPresidentCourtesy(''); setDailyRMCourtesy('');
            fetchData();
        } catch (error) {
            toast({ variant: "destructive", title: "Error al añadir día", description: error.message });
        }
    };

    const handleEditClick = (dayData) => {
        if (isUserAdmin) return;
        const courtesyData = restaurantCourtesies.find(c => c.day === dayData.day) || {};
        setEditingDay({ ...dayData, ...courtesyData });
        setIsEditDialogOpen(true);
    };

    const handleUpdateDay = async () => {
        if (isUserAdmin || !editingDay) return;
        const { day, sales, pax, general_manager_courtesy, operations_director_courtesy, president_courtesy, regional_manager_courtesy } = editingDay;
        const finalSales = parseFloat(sales);
        const finalPax = parseInt(pax, 10);

        try {
            const { error: salesUpdateError } = await supabase.from('sales_data')
                .update({ sales: finalSales, pax: finalPax })
                .eq('restaurant_id', selectedRestaurant.id)
                .eq('day', day)
                .eq('month', selectedDate.month)
                .eq('year', selectedDate.year);
            if (salesUpdateError) throw salesUpdateError;
            
            const { error: prevYearError } = await supabase.from('sales_data_previous_year').upsert({
                restaurant_id: selectedRestaurant.id,
                day: day,
                sales: finalSales,
                pax: finalPax,
                month: selectedDate.month,
                year: selectedDate.year + 1,
            }, { onConflict: 'restaurant_id,day,month,year' });
            if (prevYearError) throw prevYearError;

            await supabase.from('courtesies').upsert({
                restaurant_id: selectedRestaurant.id, day, month: selectedDate.month, year: selectedDate.year,
                general_manager_courtesy: parseFloat(general_manager_courtesy) || 0,
                operations_director_courtesy: parseFloat(operations_director_courtesy) || 0,
                president_courtesy: parseFloat(president_courtesy) || 0,
                regional_manager_courtesy: parseFloat(regional_manager_courtesy) || 0,
            }, { onConflict: 'restaurant_id,day,month,year' });

            toast({ title: "¡Éxito!", description: `Día ${day} actualizado.` });
            setIsEditDialogOpen(false); setEditingDay(null);
            fetchData();
        } catch (error) {
            toast({ variant: "destructive", title: "Error al actualizar", description: error.message });
        }
    };

    const calculateMetrics = () => {
        if (selectedDay === 'total') {
            const currentTotalSales = currentYearData.reduce((sum, day) => sum + day.sales, 0);
            const currentTotalPax = currentYearData.reduce((sum, day) => sum + day.pax, 0);
            const currentAvgCheck = currentTotalPax > 0 ? currentTotalSales / currentTotalPax : 0;
            const previousTotalSales = previousYearData.slice(0, currentYearData.length).reduce((sum, day) => sum + day.sales, 0);
            const previousTotalPax = previousYearData.slice(0, currentYearData.length).reduce((sum, day) => sum + day.pax, 0);
            const previousAvgCheck = previousTotalPax > 0 ? previousTotalSales / previousTotalPax : 0;
            return {
                title: 'Acumulado',
                mainValueSales: formatCurrency(currentTotalSales), comparisonTextSales: `vs ${formatCurrency(previousTotalSales)}`,
                diffSales: previousTotalSales > 0 ? ((currentTotalSales - previousTotalSales) / previousTotalSales) * 100 : 0,
                mainValuePax: currentTotalPax.toLocaleString(), comparisonTextPax: `vs ${previousTotalPax.toLocaleString()}`,
                diffPax: previousTotalPax > 0 ? ((currentTotalPax - previousTotalPax) / previousTotalPax) * 100 : 0,
                mainValueAvgCheck: formatCurrency(currentAvgCheck), comparisonTextAvgCheck: `vs ${formatCurrency(previousAvgCheck)}`,
                diffAvgCheck: previousAvgCheck > 0 ? ((currentAvgCheck - previousAvgCheck) / previousAvgCheck) * 100 : 0,
            };
        } else {
            const dayIndex = parseInt(selectedDay, 10) - 1;
            const currentDayData = currentYearData[dayIndex];
            const previousDayData = previousYearData[dayIndex];
            const currentDaySales = currentDayData?.sales || 0;
            const previousDaySales = previousDayData?.sales || 0;
            const currentDayPax = currentDayData?.pax || 0;
            const previousDayPax = previousDayData?.pax || 0;
            const currentAvgCheck = currentDayPax > 0 ? currentDaySales / currentDayPax : 0;
            const previousAvgCheck = previousDayPax > 0 ? previousDaySales / previousDayPax : 0;
            return {
                title: `Día ${selectedDay}`,
                mainValueSales: formatCurrency(currentDaySales), comparisonTextSales: `vs ${formatCurrency(previousDaySales)}`,
                diffSales: previousDaySales > 0 ? ((currentDaySales - previousDaySales) / previousDaySales) * 100 : 0,
                mainValuePax: currentDayPax.toLocaleString(), comparisonTextPax: `vs ${previousDayPax.toLocaleString()}`,
                diffPax: previousDayPax > 0 ? ((currentDayPax - previousDayPax) / previousDayPax) * 100 : 0,
                mainValueAvgCheck: formatCurrency(currentAvgCheck), comparisonTextAvgCheck: `vs ${previousAvgCheck > 0 ? formatCurrency(previousAvgCheck) : formatCurrency(0)}`,
                diffAvgCheck: previousAvgCheck > 0 ? ((currentAvgCheck - previousAvgCheck) / previousAvgCheck) * 100 : 0,
            };
        }
    };

    const metrics = calculateMetrics();

    const courtesyMetrics = useMemo(() => {
        const day = selectedDay === 'total' ? null : parseInt(selectedDay, 10);
        const salesData = currentYearData.filter(s => !day || s.day === day);
        const courtesyData = restaurantCourtesies.filter(c => !day || c.day === day);
        const totalSales = salesData.reduce((acc, s) => acc + s.sales, 0);
        const gmBudget = totalSales * 0.0125;
        const rmBudget = totalSales * 0.01;
        const gmSpent = courtesyData.reduce((acc, c) => acc + c.general_manager_courtesy, 0);
        const rmSpent = courtesyData.reduce((acc, c) => acc + (c.regional_manager_courtesy || 0), 0);
        const doSpent = courtesyData.reduce((acc, c) => acc + c.operations_director_courtesy, 0);
        const presidentSpent = courtesyData.reduce((acc, c) => acc + c.president_courtesy, 0);
        const doBudget = DIR_OP_LIMITS[selectedRestaurant?.id] || 0;
        return {
            gm: { spent: gmSpent, budget: gmBudget, percentage: gmBudget > 0 ? (gmSpent / gmBudget) * 100 : 0 },
            rm: { spent: rmSpent, budget: rmBudget, percentage: rmBudget > 0 ? (rmSpent / rmBudget) * 100 : 0 },
            do: { spent: doSpent, budget: doBudget, percentage: doBudget > 0 ? (doSpent / doBudget) * 100 : 0 },
            president: { spent: presidentSpent, percentage: totalSales > 0 ? (presidentSpent / totalSales) * 100 : 0 },
        };
    }, [selectedDay, currentYearData, restaurantCourtesies, selectedRestaurant?.id]);

    const pageTitle = `Dashboard - ${selectedRestaurant ? selectedRestaurant.name : 'Ventas'}`;
    const captainGoal = requiredDailySale > 0 && savedCaptainCount > 0 ? requiredDailySale / savedCaptainCount : 0;
    const waiterGoal = requiredDailySale > 0 && savedWaiterCount > 0 ? requiredDailySale / savedWaiterCount : 0;
    const isDirty = captainCount !== savedCaptainCount || waiterCount !== savedWaiterCount;

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></motion.div>
                <p className="text-slate-600 mt-4 text-lg">Cargando datos del restaurante...</p>
            </div>
        );
    }

    return (
        <>
            <Helmet><title>{pageTitle}</title><meta name="description" content={`Análisis de rendimiento para ${selectedRestaurant?.name}`} /></Helmet>
            <div className="min-h-screen bg-slate-100 p-4 relative">
                <div className="max-w-7xl mx-auto space-y-6">
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex justify-between items-center text-center space-y-2">
                        <div className="flex items-center">
                            {isUserAdmin ? 
                                <Button onClick={onBack} variant="ghost" size="icon" title="Volver a selección"><ArrowLeft className="h-6 w-6 text-slate-600" /></Button>
                                : <div className="w-10 h-10"></div>
                            }
                        </div>
                        
                        <div>
                            <h1 className="text-4xl font-bold text-slate-800 mt-12">Dashboard de Ventas Comparativo</h1>
                            <p className="text-lg text-slate-600">Sucursal Demo - Cliente</p>
                        </div>
                        <Button onClick={signOut} variant="ghost" size="icon" title="Cerrar sesión"><LogOut className="h-6 w-6 text-slate-600" /></Button>
                    </motion.div>
                    
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="flex justify-center items-center gap-4 flex-wrap">
                        <DateSelector selectedDate={selectedDate} onDateChange={setSelectedDate} />
                        <div className="w-full max-w-xs">
                            <Label className="text-sm font-medium text-slate-600">Seleccionar Vista</Label>
                            <Select value={selectedDay} onValueChange={setSelectedDay} disabled={!selectedRestaurant}>
                                <SelectTrigger className="w-full bg-white rounded-lg"><SelectValue placeholder="Seleccionar día..." /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="total">Vista Acumulada</SelectItem>
                                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(dayNum => (
                                        <SelectItem key={dayNum} value={dayNum.toString()}>Día {dayNum}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
                                <KPICards {...{ metrics, totalCurrentSales, salesGoal, totalCurrentAvgCheck, avgCheckGoal, courtesyMetrics, requiredDailySale, captainGoal, waiterGoal, captainCount, setCaptainCount, waiterCount, setWaiterCount, isDirty, handleUpdateCounts, isUserAdmin }} />
                            </motion.div>
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
                                <Card className="rounded-xl shadow-md">
                                    <CardHeader><CardTitle className="text-lg font-semibold text-slate-800">Evolución de Ventas Diarias</CardTitle></CardHeader>
                                    <CardContent><SalesChart currentYearData={currentYearData} previousYearData={previousYearData} selectedDay={selectedDay} daysInMonth={daysInMonth} /></CardContent>
                                </Card>
                            </motion.div>
                        </div>
                        <div className="space-y-6">
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.5 }}>
                                <DataInput {...{ dailySales, setDailySales, dailyPax, setDailyPax, dailyGMCourtesy, setDailyGMCourtesy, dailyDOCourtesy, setDailyDOCourtesy, dailyPresidentCourtesy, setDailyPresidentCourtesy, dailyRMCourtesy, setDailyRMCourtesy, addDay, isUserAdmin, selectedRestaurant, currentYearData, daysInMonth }} />
                            </motion.div>
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.6 }}>
                                <DailyBreakdown {...{ currentYearData, previousYearData, selectedDay, handleEditClick, daysInMonth, isUserAdmin }} />
                            </motion.div>
                        </div>
                    </div>
                </div>
                <EditDayDialog {...{ isEditDialogOpen, setIsEditDialogOpen, editingDay, setEditingDay, handleUpdateDay, isUserAdmin }} />
            </div>
        </>
    );
}

export default Dashboard;