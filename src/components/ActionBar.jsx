import { PRESTIGE_REQUIREMENT } from '../game/config';
import { formatNumber } from '../game/format';

function ActionBar({
  canPrestige,
  saveTick,
  onPrestige,
  onHardReset,
}) {
  return (
    <div className="action-bar">
      <div className="action-bar__buttons">
        <button
          type="button"
          className={`btn-prestige tabular-nums${canPrestige ? ' btn-prestige--ready' : ''}`}
          onClick={onPrestige}
          disabled={!canPrestige}
        >
          Prestige (Req: ${formatNumber(PRESTIGE_REQUIREMENT)})
        </button>

        <button
          type="button"
          className="btn-danger"
          onClick={onHardReset}
        >
          Hard Reset Game
        </button>
      </div>

      <div className="save-status" aria-live="polite">
        {saveTick > 0 && (
          <span key={saveTick} className="save-status__badge">
            Saved
          </span>
        )}
      </div>
    </div>
  );
}

export default ActionBar;
