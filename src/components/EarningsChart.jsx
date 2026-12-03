import { memo, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  TimeScale,
  Title,
  Tooltip,
} from 'chart.js';
import 'chartjs-adapter-date-fns';
import { formatCompactNumber } from '../game/format';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  TimeScale,
);

const CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    title: {
      display: true,
      text: 'Total Earnings Over Time',
      color: '#ccc',
      font: { size: 12 },
    },
    tooltip: {
      enabled: true,
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      titleFont: { size: 10 },
      bodyFont: { size: 10 },
      padding: 6,
      callbacks: {
        title: () => '',
        label: (context) => {
          if (context.parsed.y !== null) {
            return `Total Earned: $${formatCompactNumber(context.parsed.y)}`;
          }
          return '';
        },
      },
    },
  },
  scales: {
    x: {
      type: 'time',
      time: {
        unit: 'minute',
        displayFormats: { minute: 'h:mm' },
      },
      grid: { display: false },
      ticks: {
        maxRotation: 0,
        autoSkip: true,
        maxTicksLimit: 5,
        font: { size: 9 },
        color: '#aaa',
      },
      border: { display: false },
    },
    y: {
      beginAtZero: true,
      grid: {
        color: 'rgba(100, 100, 100, 0.12)',
        drawBorder: false,
      },
      ticks: {
        callback: (value) => (value === 0 ? '$0' : `$${formatCompactNumber(value)}`),
        maxTicksLimit: 4,
        font: { size: 9 },
        color: '#aaa',
      },
      border: { display: false },
    },
  },
  interaction: {
    intersect: false,
    mode: 'index',
  },
  animation: false,
  parsing: false,
  normalized: true,
};

const EarningsChart = memo(function EarningsChart({ history }) {
  const data = useMemo(
    () => ({
      datasets: [
        {
          data: history.map((point) => ({
            x: point.timestamp,
            y: point.totalEarnings,
          })),
          borderColor: 'rgb(54, 162, 235)',
          backgroundColor: 'rgba(54, 162, 235, 0.25)',
          tension: 0.2,
          pointRadius: 0,
          borderWidth: 2,
          fill: true,
        },
      ],
    }),
    [history],
  );

  return (
    <div className="panel-card chart-card">
      <Line options={CHART_OPTIONS} data={data} />
    </div>
  );
});

export default EarningsChart;
