import { memo, useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const MAX_CHART_SLICES = 6;
const OTHER_SLICE_COLOR = 'hsla(0, 0%, 60%, 0.65)';

function getUpgradeColor(id, alpha = 0.72) {
  const hue = Math.round(((id - 1) * 137.508) % 360);
  return `hsla(${hue}, 65%, 58%, ${alpha})`;
}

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
    let slices;

    if (ownedUpgrades.length <= MAX_CHART_SLICES + 1) {
      slices = ownedUpgrades.map((upgrade) => ({
        name: upgrade.name,
        level: upgrade.level,
        color: getUpgradeColor(upgrade.id, 0.72),
        border: getUpgradeColor(upgrade.id, 1),
      }));
    } else {
      const sorted = [...ownedUpgrades].sort((a, b) => b.level - a.level);
      const top = sorted.slice(0, MAX_CHART_SLICES);
      const rest = sorted.slice(MAX_CHART_SLICES);
      const otherLevels = rest.reduce((sum, u) => sum + u.level, 0);

      slices = [
        ...top.map((upgrade) => ({
          name: upgrade.name,
          level: upgrade.level,
          color: getUpgradeColor(upgrade.id, 0.72),
          border: getUpgradeColor(upgrade.id, 1),
        })),
        {
          name: `Other (${rest.length})`,
          level: otherLevels,
          color: OTHER_SLICE_COLOR,
          border: OTHER_SLICE_COLOR.replace('0.65', '1'),
        },
      ];
    }

    return {
      labels: slices.map((slice) => slice.name),
      datasets: [
        {
          label: ' Levels',
          data: slices.map((slice) => slice.level),
          backgroundColor: slices.map((slice) => slice.color),
          borderColor: slices.map((slice) => slice.border),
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
