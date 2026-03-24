import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Users, Calculator, TrendingUp, Target, Goal, Gift, Crown, UserCog, User, UserCheck } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

const formatCurrency = (amount) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

const getDiffColor = (diff) => diff > 0 ? 'text-green-600' : diff < 0 ? 'text-red-600' : 'text-blue-600';
const getBorderColor = (diff) => diff > 0 ? 'border-l-green-500' : diff < 0 ? 'border-l-red-500' : 'border-l-blue-500';

const renderDiff = (diff) => (
  <span className={`text-xs font-medium ${getDiffColor(diff)}`}>
    {diff > 0 ? '↗' : diff < 0 ? '↘' : '→'} {Math.abs(diff).toFixed(1)}%
  </span>
);

const getProgressBarColor = (percentage) => {
    if (percentage > 100) return 'bg-red-500';
    if (percentage > 80) return 'bg-yellow-500';
    return 'bg-green-500';
};

const KPICards = ({
    metrics,
    totalCurrentSales,
    salesGoal,
    totalCurrentAvgCheck,
    avgCheckGoal,
    courtesyMetrics,
    requiredDailySale,
    captainGoal,
    waiterGoal,
    captainCount,
    setCaptainCount,
    waiterCount,
    setWaiterCount,
    isDirty,
    handleUpdateCounts,
    isUserAdmin
}) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <Card className={`rounded-xl shadow-md border-l-4 ${getBorderColor(metrics.diffSales)}`}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Ventas ({metrics.title})</CardTitle>
                    <DollarSign className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">{metrics.mainValueSales}</div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">{metrics.comparisonTextSales}</span>
                        {renderDiff(metrics.diffSales)}
                    </div>
                </CardContent>
            </Card>

            <Card className={`rounded-xl shadow-md border-l-4 ${getBorderColor(metrics.diffPax)}`}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Nº de Pax ({metrics.title})</CardTitle>
                    <Users className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">{metrics.mainValuePax}</div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">{metrics.comparisonTextPax}</span>
                        {renderDiff(metrics.diffPax)}
                    </div>
                </CardContent>
            </Card>

            <Card className={`rounded-xl shadow-md border-l-4 ${getBorderColor(metrics.diffAvgCheck)}`}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Cheque Prom. ({metrics.title})</CardTitle>
                    <Calculator className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">{metrics.mainValueAvgCheck}</div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">{metrics.comparisonTextAvgCheck}</span>
                        {renderDiff(metrics.diffAvgCheck)}
                    </div>
                </CardContent>
            </Card>
            
            <Card className="rounded-xl shadow-md border-l-4 border-l-purple-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Venta Diaria Necesaria</CardTitle>
                    <Goal className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">
                        {formatCurrency(requiredDailySale > 0 ? requiredDailySale : 0)}
                    </div>
                    <p className="text-xs text-slate-500">
                        Para alcanzar la meta mensual
                    </p>
                </CardContent>
            </Card>

            <Card className="rounded-xl shadow-md border-l-4 border-l-blue-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Meta de Venta (Acumulado)</CardTitle>
                    <Target className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">{formatCurrency(totalCurrentSales)}</div>
                    <div className="flex items-center justify-end text-xs font-semibold text-blue-600 mt-1">
                        <Target className="h-3 w-3 mr-1" /> {formatCurrency(salesGoal)}
                    </div>
                    <Progress value={salesGoal > 0 ? (totalCurrentSales / salesGoal) * 100 : 0} className="mt-2 h-2" />
                    <p className="text-right text-xs text-slate-500 mt-1">
                        {salesGoal > 0 ? ((totalCurrentSales / salesGoal) * 100).toFixed(1) : '0.0'}%
                    </p>
                </CardContent>
            </Card>

            <Card className="rounded-xl shadow-md border-l-4 border-l-green-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Meta Cheque Promedio (Acumulado)</CardTitle>
                    <TrendingUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                    <div className="flex justify-between items-baseline">
                        <div className="text-2xl font-bold text-slate-800">{formatCurrency(totalCurrentAvgCheck)}</div>
                        <div className="text-sm font-semibold text-green-600">{formatCurrency(avgCheckGoal)}</div>
                    </div>
                    <Progress value={avgCheckGoal > 0 ? (totalCurrentAvgCheck / avgCheckGoal) * 100 : 0} className="mt-2 h-2" indicatorClassName="bg-green-500" />
                    <p className="text-right text-xs text-slate-500 mt-1">
                        {avgCheckGoal > 0 ? ((totalCurrentAvgCheck / avgCheckGoal) * 100).toFixed(1) : '0.0'}%
                    </p>
                </CardContent>
            </Card>
            
            <Card className="rounded-xl shadow-md border-l-4 border-l-orange-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Cortesías Gerente Gral.</CardTitle>
                    <Gift className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">{formatCurrency(courtesyMetrics.gm.spent)}</div>
                    <p className="text-xs text-slate-500">Presupuesto: {formatCurrency(courtesyMetrics.gm.budget)}</p>
                    <Progress value={courtesyMetrics.gm.percentage} className="mt-2 h-2" indicatorClassName={getProgressBarColor(courtesyMetrics.gm.percentage)} />
                </CardContent>
            </Card>
             <Card className="rounded-xl shadow-md border-l-4 border-l-rose-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Cortesías Director Op.</CardTitle>
                    <Gift className="h-4 w-4 text-rose-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">{formatCurrency(courtesyMetrics.do.spent)}</div>
                    <p className="text-xs text-slate-500">Límite: {formatCurrency(courtesyMetrics.do.budget)}</p>
                    <Progress value={courtesyMetrics.do.percentage} className="mt-2 h-2" indicatorClassName={getProgressBarColor(courtesyMetrics.do.percentage)} />
                </CardContent>
            </Card>
            <Card className="rounded-xl shadow-md border-l-4 border-l-amber-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Cortesías Presidente</CardTitle>
                    <Crown className="h-4 w-4 text-amber-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">{formatCurrency(courtesyMetrics.president.spent)}</div>
                    <p className="text-xs text-slate-500">{courtesyMetrics.president.percentage.toFixed(2)}% de la venta</p>
                    <Progress value={courtesyMetrics.president.percentage} className="mt-2 h-2" indicatorClassName="bg-amber-500" />
                </CardContent>
            </Card>
            <Card className="rounded-xl shadow-md border-l-4 border-l-cyan-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Cortesías Gerente Regional</CardTitle>
                    <UserCheck className="h-4 w-4 text-cyan-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-800">{formatCurrency(courtesyMetrics.rm.spent)}</div>
                    <p className="text-xs text-slate-500">Presupuesto: {formatCurrency(courtesyMetrics.rm.budget)}</p>
                    <Progress value={courtesyMetrics.rm.percentage} className="mt-2 h-2" indicatorClassName={getProgressBarColor(courtesyMetrics.rm.percentage)} />
                </CardContent>
            </Card>

            <Card className="rounded-xl shadow-md border-l-4 border-l-indigo-500 flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Meta por Capitán</CardTitle>
                <UserCog className="h-4 w-4 text-indigo-600" />
              </CardHeader>
              <CardContent className="flex-grow flex flex-col justify-between">
                <div>
                    <div className="text-2xl font-bold text-slate-800">{formatCurrency(captainGoal)}</div>
                    <p className="text-xs text-slate-500 mb-2">Capitanes: {captainCount}</p>
                    <Slider value={[captainCount]} min={1} max={10} step={1} onValueChange={(value) => setCaptainCount(value[0])} disabled={isUserAdmin} />
                </div>
                 {isDirty && !isUserAdmin && (
                  <Button onClick={handleUpdateCounts} size="sm" className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700">
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Actualizar
                  </Button>
                 )}
              </CardContent>
            </Card>
            
            <Card className="rounded-xl shadow-md border-l-4 border-l-teal-500 flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Meta por Mesero</CardTitle>
                <User className="h-4 w-4 text-teal-600" />
              </CardHeader>
              <CardContent className="flex-grow flex flex-col justify-between">
                <div>
                    <div className="text-2xl font-bold text-slate-800">{formatCurrency(waiterGoal)}</div>
                    <p className="text-xs text-slate-500 mb-2">Meseros: {waiterCount}</p>
                    <Slider value={[waiterCount]} min={1} max={30} step={1} onValueChange={(value) => setWaiterCount(value[0])} disabled={isUserAdmin} />
                </div>
                 {isDirty && !isUserAdmin && (
                  <Button onClick={handleUpdateCounts} size="sm" className="w-full mt-4 bg-teal-600 hover:bg-teal-700">
                     <RefreshCw className="mr-2 h-4 w-4" />
                     Actualizar
                  </Button>
                 )}
              </CardContent>
            </Card>
        </div>
    );
};

export default KPICards;