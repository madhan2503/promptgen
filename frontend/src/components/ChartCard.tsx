import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  RadialLinearScale,
  ArcElement,
  Filler
} from 'chart.js';
import { Bar, Line, Doughnut, Radar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  RadialLinearScale,
  ArcElement,
  Filler
);

interface ChartCardProps {
  title: string;
  subtitle?: string;
  type: 'bar' | 'line' | 'doughnut' | 'radar';
  data: any;
  options?: any;
  height?: number;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  type,
  data,
  options,
  height = 280
}) => {
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#94a3b8',
          font: { family: 'Outfit', size: 12 }
        }
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 10,
        boxPadding: 4,
        usePointStyle: true
      }
    },
    scales: type === 'doughnut' || type === 'radar' ? undefined : {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#64748b', font: { family: 'Outfit', size: 11 } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#64748b', font: { family: 'Outfit', size: 11 } },
        beginAtZero: true,
        max: 100
      }
    }
  };

  const mergedOptions = { ...defaultOptions, ...options };

  return (
    <div className="glass-card">
      <div className="card-header" style={{ padding: '1rem 1.25rem' }}>
        <div>
          <div className="card-title" style={{ fontSize: '1rem' }}>{title}</div>
          {subtitle && (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>
      <div className="card-body" style={{ padding: '1.25rem', height: `${height}px` }}>
        {type === 'bar' && <Bar data={data} options={mergedOptions} />}
        {type === 'line' && <Line data={data} options={mergedOptions} />}
        {type === 'doughnut' && <Doughnut data={data} options={mergedOptions} />}
        {type === 'radar' && <Radar data={data} options={mergedOptions} />}
      </div>
    </div>
  );
};
