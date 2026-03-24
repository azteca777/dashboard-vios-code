import React, { useEffect, useRef } from 'react';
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
    import { Line } from 'react-chartjs-2';

    ChartJS.register(
      CategoryScale,
      LinearScale,
      PointElement,
      LineElement,
      Title,
      Tooltip,
      Legend
    );

    const SalesChart = ({ currentYearData, previousYearData, selectedDay, daysInMonth }) => {
      const chartRef = useRef();

      const labels = Array.from({ length: daysInMonth }, (_, i) => `Día ${i + 1}`);

      const currentYearSales = Array.from({ length: daysInMonth }, (_, i) => {
        const dayData = currentYearData.find(d => d.day === i + 1);
        return dayData ? dayData.sales : null;
      });

      const previousYearSales = Array.from({ length: daysInMonth }, (_, i) => {
        const dayData = previousYearData.find(d => d.day === i + 1);
        return dayData ? dayData.sales : null;
      });

      const selectedDayIndex = selectedDay !== 'total' ? parseInt(selectedDay, 10) - 1 : -1;

      const data = {
        labels,
        datasets: [
          {
            label: 'Año Actual',
            data: currentYearSales,
            borderColor: 'rgb(37, 99, 235)',
            backgroundColor: 'rgba(37, 99, 235, 0.1)',
            borderWidth: 2,
            fill: false,
            tension: 0.1,
            pointBackgroundColor: (context) => context.dataIndex === selectedDayIndex ? 'rgb(255, 99, 132)' : 'rgb(37, 99, 235)',
            pointBorderColor: (context) => context.dataIndex === selectedDayIndex ? 'rgb(255, 99, 132)' : 'rgb(37, 99, 235)',
            pointRadius: (context) => context.dataIndex === selectedDayIndex ? 7 : 4,
            pointHoverRadius: (context) => context.dataIndex === selectedDayIndex ? 9 : 6,
          },
          {
            label: 'Año Anterior',
            data: previousYearSales,
            borderColor: 'rgb(107, 114, 128)',
            backgroundColor: 'rgba(107, 114, 128, 0.1)',
            borderWidth: 2,
            fill: false,
            tension: 0.1,
            pointBackgroundColor: (context) => context.dataIndex === selectedDayIndex ? 'rgb(255, 159, 64)' : 'rgb(107, 114, 128)',
            pointBorderColor: (context) => context.dataIndex === selectedDayIndex ? 'rgb(255, 159, 64)' : 'rgb(107, 114, 128)',
            pointRadius: (context) => context.dataIndex === selectedDayIndex ? 6 : 3,
            pointHoverRadius: (context) => context.dataIndex === selectedDayIndex ? 8 : 5,
          },
        ],
      };

      const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              font: {
                family: 'Inter',
                size: 12,
              },
              color: 'rgb(51, 65, 85)',
            },
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleColor: 'white',
            bodyColor: 'white',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            cornerRadius: 8,
            displayColors: true,
            callbacks: {
              label: function(context) {
                const value = context.parsed.y;
                if (value === null) return null;
                return `${context.dataset.label}: ${new Intl.NumberFormat('es-MX', {
                  style: 'currency',
                  currency: 'MXN',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                }).format(value)}`;
              }
            }
          },
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(148, 163, 184, 0.1)',
            },
            ticks: {
              color: 'rgb(100, 116, 139)',
              font: {
                family: 'Inter',
                size: 11,
              },
            },
          },
          y: {
            grid: {
              color: 'rgba(148, 163, 184, 0.1)',
            },
            ticks: {
              color: 'rgb(100, 116, 139)',
              font: {
                family: 'Inter',
                size: 11,
              },
              callback: function(value) {
                return new Intl.NumberFormat('es-MX', {
                  style: 'currency',
                  currency: 'MXN',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                  notation: 'compact'
                }).format(value);
              }
            },
          },
        },
        interaction: {
          intersect: false,
          mode: 'index',
        },
        elements: {
          line: {
            borderJoinStyle: 'round',
          },
        },
      };

      useEffect(() => {
        const chart = chartRef.current;
        if (chart && selectedDayIndex !== -1) {
          if (chart.tooltip.getActiveElements().length === 0) {
            chart.tooltip.setActiveElements([
              { datasetIndex: 0, index: selectedDayIndex },
              { datasetIndex: 1, index: selectedDayIndex }
            ]);
            chart.update();
          }
        }
      }, [selectedDayIndex]);

      return (
        <div className="h-80 w-full">
          <Line ref={chartRef} data={data} options={options} />
        </div>
      );
    };

    export default SalesChart;