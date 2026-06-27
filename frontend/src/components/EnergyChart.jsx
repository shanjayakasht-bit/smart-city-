import React, { useState, useEffect, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { getSocket } from '../services/socket';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const MAX_POINTS = 15;

const EnergyChart = () => {
    const chartRef = useRef(null);
    const [chartData, setChartData] = useState({
        labels: [],
        datasets: [{
            label: 'Grid Load',
            data: [],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59,130,246,0.1)',
            fill: true,
            tension: 0.45,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: '#3b82f6',
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 2,
            borderWidth: 3,
        }],
    });

    useEffect(() => {
        const socket = getSocket();

        const handleUpdate = (payload) => {
            if (payload.sensor !== 'energy') return;

            const newValue = payload.reading_value;
            const time     = new Date(payload.recorded_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

            setChartData((prev) => ({
                labels: [...prev.labels.slice(-(MAX_POINTS - 1)), time],
                datasets: [{
                    ...prev.datasets[0],
                    data: [...prev.datasets[0].data.slice(-(MAX_POINTS - 1)), newValue],
                    backgroundColor: (context) => {
                        const chart = context.chart;
                        const { ctx, chartArea } = chart;
                        if (!chartArea) return null;
                        const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                        gradient.addColorStop(0, 'rgba(59,130,246,0)');
                        gradient.addColorStop(1, 'rgba(59,130,246,0.2)');
                        return gradient;
                    },
                }],
            }));
        };

        socket.on('sensor:update', handleUpdate);
        return () => socket.off('sensor:update', handleUpdate);
    }, []);

    const options = {
        maintainAspectRatio: false,
        responsive: true,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#0f172a',
                titleColor: '#94a3b8',
                bodyColor: '#f1f5f9',
                padding: 16,
                cornerRadius: 12,
                displayColors: false,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.1)',
            },
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: '#475569', font: { size: 10, weight: 600 } },
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
                ticks: {
                    color: '#475569',
                    font: { size: 10, weight: 600 },
                    callback: (v) => `${v}kW`,
                },
                suggestedMin: 0,
                suggestedMax: 600,
            },
        },
        animation: { duration: 300 },
    };

    return (
        <div style={{ height: '400px', width: '100%', padding: '10px' }}>
            {chartData.labels.length === 0 ? (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '12px', color: 'var(--text-muted)' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6', animation: 'pulse 2s infinite' }} />
                    <span style={{ fontSize: '13px' }}>Waiting for live energy data…</span>
                </div>
            ) : (
                <Line ref={chartRef} data={chartData} options={options} />
            )}
        </div>
    );
};

export default EnergyChart;
