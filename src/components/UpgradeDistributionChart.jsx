import { memo, useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

// Distinct muted palette covering all 10 upgrade tiers stably by upgrade ID
const UPGRADE_COLORS = [
  'rgba(75, 192, 192, 0.72)',  // Clicker - Teal
  'rgba(54, 162, 235, 0.72)',  // Farm - Blue
  'rgba(255, 206, 86, 0.72)',  // Mine - Yellow
  'rgba(255, 99, 132, 0.72)',  // Factory - Rose
  'rgba(153, 102, 255, 0.72)', // Bank - Purple
  'rgba(255, 159, 64, 0.72)',  // Temple - Orange
  'rgba(76, 175, 80, 0.72)',   // Portal - Green
  'rgba(233, 114, 190, 0.72)', // Alchemy Lab - Pink
  'rgba(100, 181, 246, 0.72)', // Shipment - Sky
  'rgba(186, 147, 255, 0.72)', // Time Machine - Lavender
];

const DOUGHNUT_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'bottom',
      labels: {
        boxWidth: 12,
        padding: 12,
        font: { size: 10 },
        color: '#ccc',
      },
    },
    title: { display: false },
    tooltip: {
      enabled: true,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      titleFont: { size: 11 },
      bodyFont: { size: 11 },
      padding: 8,
      callbacks: {
        label: (context) => {
          const name = context.label || '';
          const value = context.raw;
          const total = context.chart.getDatasetMeta(0).total || 1;
          const percentage = ((value / total) * 100).toFixed(1);
          const unit = value === 1 ? 'Level' : 'Levels';
          return `${name}: ${value} ${unit} (${percentage}%)`;
        },
      },
    },
  },
  cutout: '65%',
  animation: {
    animateRotate: true,
    animateScale: false,
  },
};

const UpgradeDistributionChart = memo(function UpgradeDistributionChart({ upgrades }) {
  const ownedUpgrades = useMemo(
    () => upgrades.filter((upgrade) => upgrade.level > 0),
    [upgrades],
  );

  const data = useMemo(() => {
    const colors = ownedUpgrades.map(
      (upgrade) => UPGRADE_COLORS[(upgrade.id - 1) % UPGRADE_COLORS.length],
    );

    return {
      labels: ownedUpgrades.map((upgrade) => upgrade.name),
      datasets: [
        {
          label: ' Levels',
          data: ownedUpgrades.map((upgrade) => upgrade.level),
          backgroundColor: colors,
          borderColor: colors.map((color) => color.replace('0.72', '1')),
          borderWidth: 1,
          hoverOffset: 4,
        },
      ],
    };
  }, [ownedUpgrades]);

  if (ownedUpgrades.length === 0) {
    return (
      <div className="distribution-placeholder">
        Purchase upgrades to see distribution.
      </div>
    );
  }

  return (
    <div className="distribution-chart">
      <Doughnut options={DOUGHNUT_OPTIONS} data={data} />
    </div>
  );
});

export default UpgradeDistributionChart;
