import React, { useState, useEffect, useMemo, useCallback } from 'react';
    import { Helmet } from 'react-helmet';
    import { motion } from 'framer-motion';
    import { DollarSign, Users, Calculator, LogOut, ArrowUp, ArrowDown, Gift, Crown, UserCheck } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
    import { useToast } from '@/components/ui/use-toast';
    import { supabase } from '@/lib/customSupabaseClient';
    import { useAuth } from '@/contexts/SupabaseAuthContext';
    import { Line } from 'react-chartjs-2';
    import DateSelector from '@/components/DateSelector';
    import {
      Chart as ChartJS,
      CategoryScale,
      LinearScale,
      PointElement,
      LineElement,
      Title,
      Tooltip,
      Legend,
    } from 'chart.js';

    ChartJS.register(
      CategoryScale,
      LinearScale,
      PointElement,
      LineElement,
      Title,
      Tooltip,
      Legend
    );

    const formatCurrency = (amount) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

    const KPICard = ({ title, value, comparison, icon: Icon }) => {
        const isPositive = comparison && comparison.diffPercentage >= 0;
        return (
            <Card className="rounded-xl shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">{title}</CardTitle>
                    <Icon className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">{value}</div>
                    {comparison && (
                        <div className="text-xs text-slate-500 flex justify-between items-center">
                            <span>vs {comparison.vs}</span>
                            <span className={`flex items-center font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                                {isPositive ? <ArrowUp className="h-3 w-3 mr-1" /> : <ArrowDown className="h-3 w-3 mr-1" />}
                                {comparison.diff} ({comparison.diffPercentage.toFixed(1)}%)
                            </span>
                        </div>
                    )}
                </CardContent>
            </Card>
        );
    };

    const MasterDashboard = () => {
        const { signOut } = useAuth();
        const { toast } = useToast();
        const [loading, setLoading] = useState(true);
        const [data, setData] = useState({
            restaurants: [],
            zones: [],
            salesData: [],
            previousYearSales: [],
            courtesies: [],
        });
        const [activeFilter, setActiveFilter] = useState('General');
        const [selectedDate, setSelectedDate] = useState(() => {
            const today = new Date();
            return { month: today.getMonth() + 1, year: today.getFullYear() };
        });

        const fetchData = useCallback(async () => {
            setLoading(true);
            try {
                const salesPromise = supabase.from('sales_data').select('*').eq('month', selectedDate.month).eq('year', selectedDate.year);
                const courtesiesPromise = supabase.from('courtesies').select('*').eq('month', selectedDate.month).eq('year', selectedDate.year);
                const restaurantsPromise = supabase.from('restaurants').select('*');
                const zonesPromise = supabase.from('zones').select('*').order('name');
                const prevYearSalesPromise = supabase.from('sales_data_previous_year').select('*').eq('month', selectedDate.month).eq('year', selectedDate.year);

                const [
                    { data: salesData, error: salesError },
                    { data: courtesies, error: courtesiesError },
                    { data: restaurants, error: restaurantsError },
                    { data: zones, error: zonesError },
                    { data: previousYearSales, error: prevYearError },
                ] = await Promise.all([salesPromise, courtesiesPromise, restaurantsPromise, zonesPromise, prevYearSalesPromise]);

                if (salesError || courtesiesError || restaurantsError || zonesError) {
                    throw salesError || courtesiesError || restaurantsError || zonesError;
                }
                if (prevYearError) {
                    console.warn("Could not fetch previous year data for Master Dashboard:", prevYearError.message);
                }

                setData({
                    restaurants: restaurants || [],
                    zones: zones || [],
                    salesData: salesData || [],
                    previousYearSales: previousYearSales || [],
                    courtesies: courtesies || [],
                });

            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Error al cargar datos maestros",
                    description: error.message,
                });
            } finally {
                setLoading(false);
            }
        }, [toast, selectedDate]);

        useEffect(() => {
            fetchData();
        }, [fetchData]);

        const filteredData = useMemo(() => {
            if (activeFilter === 'General') {
                return {
                    restaurants: data.restaurants,
                    salesData: data.salesData,
                    previousYearSales: data.previousYearSales,
                    courtesies: data.courtesies,
                };
            }
            const zone = data.zones.find(z => z.name === activeFilter);
            if (!zone) return { restaurants: [], salesData: [], previousYearSales: [], courtesies: [] };

            const restaurantIdsInZone = data.restaurants.filter(r => r.zone_id === zone.id).map(r => r.id);

            return {
                restaurants: data.restaurants.filter(r => restaurantIdsInZone.includes(r.id)),
                salesData: data.salesData.filter(s => restaurantIdsInZone.includes(s.restaurant_id)),
                previousYearSales: data.previousYearSales.filter(s => restaurantIdsInZone.includes(s.restaurant_id)),
                courtesies: data.courtesies.filter(c => restaurantIdsInZone.includes(c.restaurant_id)),
            };
        }, [activeFilter, data]);

        const metrics = useMemo(() => {
            const totalSales = filteredData.salesData.reduce((acc, s) => acc + s.sales, 0);
            const totalPax = filteredData.salesData.reduce((acc, s) => acc + s.pax, 0);
            const avgCheck = totalPax > 0 ? totalSales / totalPax : 0;

            const daysWithSales = new Set(filteredData.salesData.map(s => s.day));
            const prevYearSales = filteredData.previousYearSales
                .filter(s => daysWithSales.has(s.day))
                .reduce((acc, s) => acc + s.sales, 0);
            const prevYearPax = filteredData.previousYearSales
                .filter(s => daysWithSales.has(s.day))
                .reduce((acc, s) => acc + s.pax, 0);
            const prevYearAvgCheck = prevYearPax > 0 ? prevYearSales / prevYearPax : 0;
            
            const totalGMCourtesy = filteredData.courtesies.reduce((acc, c) => acc + c.general_manager_courtesy, 0);
            const totalDOCourtesy = filteredData.courtesies.reduce((acc, c) => acc + c.operations_director_courtesy, 0);
            const totalPresidentCourtesy = filteredData.courtesies.reduce((acc, c) => acc + c.president_courtesy, 0);
            const totalRMCourtesy = filteredData.courtesies.reduce((acc, c) => acc + (c.regional_manager_courtesy || 0), 0);

            return {
                totalSales: { value: totalSales, vsPrevYear: prevYearSales },
                avgCheck: { value: avgCheck, vsPrevYear: prevYearAvgCheck },
                pax: { value: totalPax, vsPrevYear: prevYearPax },
                courtesies: { gm: totalGMCourtesy, do: totalDOCourtesy, president: totalPresidentCourtesy, rm: totalRMCourtesy }
            };
        }, [filteredData]);

        const chartData = useMemo(() => {
            const today = new Date();
            const currentDay = today.getDate();
            const currentMonth = today.getMonth() + 1;
            const currentYear = today.getFullYear();

            const isCurrentMonthAndYear = selectedDate.month === currentMonth && selectedDate.year === currentYear;
            const lastDayToShow = isCurrentMonthAndYear ? currentDay : 31;

            const daysInMonth = new Date(selectedDate.year, selectedDate.month, 0).getDate();
            const labels = Array.from({ length: daysInMonth }, (_, i) => `Día ${i + 1}`);
            const salesByDay = {};
            const goalByDay = {};
            const prevYearSalesByDay = {};

            for (const sale of filteredData.salesData) {
                salesByDay[sale.day] = (salesByDay[sale.day] || 0) + sale.sales;
            }
            for (const restaurant of filteredData.restaurants) {
                for (let i = 1; i <= daysInMonth; i++) {
                    goalByDay[i] = (goalByDay[i] || 0) + (restaurant.monthly_goal / daysInMonth);
                }
            }
            for (const sale of filteredData.previousYearSales) {
                prevYearSalesByDay[sale.day] = (prevYearSalesByDay[sale.day] || 0) + sale.sales;
            }

            const accumulatedSales = labels.map((_, i) => {
                const day = i + 1;
                if (day > lastDayToShow) return null;
                return Array.from({length: day}).reduce((sum, __, j) => sum + (salesByDay[j + 1] || 0), 0);
            });
            const accumulatedGoal = labels.map((_, i) => Array.from({length: i + 1}).reduce((sum, __, j) => sum + (goalByDay[j + 1] || 0), 0));
            const accumulatedPrevYearSales = labels.map((_, i) => Array.from({length: i + 1}).reduce((sum, __, j) => sum + (prevYearSalesByDay[j + 1] || 0), 0));

            return {
                labels,
                datasets: [
                    { label: 'Venta Acumulada Actual', data: accumulatedSales, borderColor: 'rgb(37, 99, 235)', tension: 0.1, spanGaps: true },
                    { label: 'Meta de Venta Acumulada', data: accumulatedGoal, borderColor: 'rgb(255, 99, 132)', tension: 0.1 },
                    { label: 'Venta Acumulada Año Anterior', data: accumulatedPrevYearSales, borderColor: 'rgb(107, 114, 128)', tension: 0.1, borderDash: [5, 5] },
                ],
            };
        }, [filteredData, selectedDate]);

        const restaurantRanking = useMemo(() => {
            const today = new Date();
            const currentDay = today.getDate();
            const currentMonth = today.getMonth() + 1;
            const currentYear = today.getFullYear();
            const previousDay = currentDay - 1;

            const isCurrentMonthAndYear = selectedDate.month === currentMonth && selectedDate.year === currentYear;

            return filteredData.restaurants.map(r => {
                const restaurantSales = filteredData.salesData.filter(s => s.restaurant_id === r.id);
                const restaurantCourtesies = filteredData.courtesies.filter(c => c.restaurant_id === r.id);
                const accumulatedSale = restaurantSales.reduce((acc, s) => acc + s.sales, 0);
                const accumulatedPax = restaurantSales.reduce((acc, s) => acc + s.pax, 0);
                const avgCheck = accumulatedPax > 0 ? accumulatedSale / accumulatedPax : 0;
                const accumulatedGMCourtesy = restaurantCourtesies.reduce((acc, c) => acc + c.general_manager_courtesy, 0);
                const accumulatedDOCourtesy = restaurantCourtesies.reduce((acc, c) => acc + c.operations_director_courtesy, 0);
                const accumulatedRMCourtesy = restaurantCourtesies.reduce((acc, c) => acc + (c.regional_manager_courtesy || 0), 0);
                const monthlyGoal = r.monthly_goal;
                const compliance = monthlyGoal > 0 ? (accumulatedSale / monthlyGoal) * 100 : 0;

                let hasMissingData = false;
                if (isCurrentMonthAndYear && previousDay > 0) {
                    const hasDataForPreviousDay = restaurantSales.some(s => s.day === previousDay);
                    if (!hasDataForPreviousDay) {
                        hasMissingData = true;
                    }
                }

                return { id: r.id, name: r.name, sale: accumulatedSale, goal: monthlyGoal, compliance, pax: accumulatedPax, avgCheck, gmCourtesy: accumulatedGMCourtesy, doCourtesy: accumulatedDOCourtesy, rmCourtesy: accumulatedRMCourtesy, hasMissingData };
            }).sort((a, b) => b.sale - a.sale);
        }, [filteredData, selectedDate]);

        if (loading) {
            return (
                <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full"></motion.div>
                </div>
            );
        }

        return (
            <>
                <Helmet>
                    <title>Dashboard General (Zona Caribe)</title>
                    <meta name="description" content="Vista consolidada del rendimiento del grupo." />
                </Helmet>
                <div className="min-h-screen bg-slate-100 p-4 lg:p-8">
                    <div className="max-w-8xl mx-auto">
                        <header className="relative flex flex-col items-center mb-6 gap-4">
                            <Button onClick={signOut} variant="ghost" size="icon" className="absolute top-0 right-0 text-slate-600 hover:text-red-600">
                                <LogOut className="h-5 w-5" />
                            </Button>
                            <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/9aa8e1f3cee179cfd0e5011ef22c589e.png" alt="Grupo RosaNegra Logo" className="h-24" />
                            <h1 className="text-3xl font-bold text-slate-800 text-center">Dashboard General (Zona Caribe)</h1>
                            <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
                                <DateSelector selectedDate={selectedDate} onDateChange={setSelectedDate} />
                                <div className="flex items-center gap-2 bg-white p-1 rounded-full shadow-sm">
                                    <Button onClick={() => setActiveFilter('General')} variant={activeFilter === 'General' ? 'secondary' : 'ghost'} className="rounded-full">General</Button>
                                    {data.zones.map(zone => (
                                        <Button key={zone.id} onClick={() => setActiveFilter(zone.name)} variant={activeFilter === zone.name ? 'secondary' : 'ghost'} className="rounded-full">{zone.name}</Button>
                                    ))}
                                </div>
                            </div>
                        </header>

                        <main className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-6">
                                <KPICard title="Venta Total (Acumulado)" value={formatCurrency(metrics.totalSales.value)} icon={DollarSign} comparison={{ vs: formatCurrency(metrics.totalSales.vsPrevYear), diff: formatCurrency(metrics.totalSales.value - metrics.totalSales.vsPrevYear), diffPercentage: metrics.totalSales.vsPrevYear > 0 ? ((metrics.totalSales.value - metrics.totalSales.vsPrevYear) / metrics.totalSales.vsPrevYear) * 100 : 0 }} />
                                <KPICard title="Ticket Promedio (Acumulado)" value={formatCurrency(metrics.avgCheck.value)} icon={Calculator} comparison={{ vs: formatCurrency(metrics.avgCheck.vsPrevYear), diff: formatCurrency(metrics.avgCheck.value - metrics.avgCheck.vsPrevYear), diffPercentage: metrics.avgCheck.vsPrevYear > 0 ? ((metrics.avgCheck.value - metrics.avgCheck.vsPrevYear) / metrics.avgCheck.vsPrevYear) * 100 : 0 }} />
                                <KPICard title="Pax (Acumulado)" value={metrics.pax.value.toLocaleString()} icon={Users} comparison={{ vs: metrics.pax.vsPrevYear.toLocaleString(), diff: (metrics.pax.value - metrics.pax.vsPrevYear).toLocaleString(), diffPercentage: metrics.pax.vsPrevYear > 0 ? ((metrics.pax.value - metrics.pax.vsPrevYear) / metrics.pax.vsPrevYear) * 100 : 0 }} />
                                <KPICard title="Cortesías Gerente Gral." value={formatCurrency(metrics.courtesies.gm)} icon={Gift} />
                                <KPICard title="Cortesías Director Op." value={formatCurrency(metrics.courtesies.do)} icon={Gift} />
                                <KPICard title="Cortesías Presidente" value={formatCurrency(metrics.courtesies.president)} icon={Crown} />
                                <KPICard title="Cortesías Gerente Regional" value={formatCurrency(metrics.courtesies.rm)} icon={UserCheck} />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                                <Card className="lg:col-span-2 rounded-xl shadow-md">
                                    <CardHeader><CardTitle className="text-lg font-semibold text-slate-800">Progreso Acumulado del Mes</CardTitle></CardHeader>
                                    <CardContent className="h-96"><Line data={chartData} options={{ responsive: true, maintainAspectRatio: false }} /></CardContent>
                                </Card>
                                <Card className="lg:col-span-3 rounded-xl shadow-md">
                                    <CardHeader><CardTitle className="text-lg font-semibold text-slate-800">Ranking de Restaurantes (Venta Acumulada)</CardTitle></CardHeader>
                                    <CardContent>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-left">
                                                <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                                                    <tr>
                                                        <th scope="col" className="px-4 py-3">#</th>
                                                        <th scope="col" className="px-4 py-3">Restaurante</th>
                                                        <th scope="col" className="px-4 py-3 text-right">Venta</th>
                                                        <th scope="col" className="px-4 py-3 text-right">Meta</th>
                                                        <th scope="col" className="px-4 py-3 text-right">% Cumpl.</th>
                                                        <th scope="col" className="px-4 py-3 text-right">Pax</th>
                                                        <th scope="col" className="px-4 py-3 text-right">Cheque Promedio</th>
                                                        <th scope="col" className="px-4 py-3 text-right">Cortesías GG</th>
                                                        <th scope="col" className="px-4 py-3 text-right">Cortesías DO</th>
                                                        <th scope="col" className="px-4 py-3 text-right">Cortesías GR</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {restaurantRanking.map((r, index) => (
                                                        <tr key={r.id} className="border-b">
                                                            <td className="px-4 py-3 font-bold">{index + 1}</td>
                                                            <td className={`px-4 py-3 font-semibold ${r.hasMissingData ? 'bg-orange-200' : ''}`}>{r.name}</td>
                                                            <td className="px-4 py-3 text-right">{formatCurrency(r.sale)}</td>
                                                            <td className="px-4 py-3 text-right text-blue-600">{formatCurrency(r.goal)}</td>
                                                            <td className={`px-4 py-3 text-right font-bold ${r.compliance >= 100 ? 'text-green-600' : 'text-red-600'}`}>{r.compliance.toFixed(1)}%</td>
                                                            <td className="px-4 py-3 text-right">{r.pax.toLocaleString()}</td>
                                                            <td className="px-4 py-3 text-right">{formatCurrency(r.avgCheck)}</td>
                                                            <td className="px-4 py-3 text-right">{formatCurrency(r.gmCourtesy)}</td>
                                                            <td className="px-4 py-3 text-right">{formatCurrency(r.doCourtesy)}</td>
                                                            <td className="px-4 py-3 text-right">{formatCurrency(r.rmCourtesy)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </main>
                    </div>
                </div>
            </>
        );
    };

    export default MasterDashboard;