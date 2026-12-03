import { useEffect, useRef, useState } from 'react';
import { formatCompactNumber, formatNumber } from '../game/format';

const MAX_ACTIVE_EFFECTS = 30;

function ClickArea({
  coins,
  coinsPerSecond,
  clickValue,
  prestigeFlashTick,
  onCoinClick,
}) {
  const [clickEffects, setClickEffects] = useState([]);
  const [cpsPop, setCpsPop] = useState(false);
  const [clickValPop, setClickValPop] = useState(false);
  const [isPrestigeFlashing, setIsPrestigeFlashing] = useState(false);

  const coinRef = useRef(null);
  const effectIdRef = useRef(0);
  const prevCpsRef = useRef(coinsPerSecond);
  const prevClickValueRef = useRef(clickValue);

  // Subtle pop when CPS increases
  useEffect(() => {
    if (coinsPerSecond > prevCpsRef.current) {
      setCpsPop(false);
      const raf = requestAnimationFrame(() => setCpsPop(true));
      prevCpsRef.current = coinsPerSecond;
      return () => cancelAnimationFrame(raf);
    }
    prevCpsRef.current = coinsPerSecond;
    return undefined;
  }, [coinsPerSecond]);

  // Subtle pop when click power increases
  useEffect(() => {
    if (clickValue > prevClickValueRef.current) {
      setClickValPop(false);
      const raf = requestAnimationFrame(() => setClickValPop(true));
      prevClickValueRef.current = clickValue;
      return () => cancelAnimationFrame(raf);
    }
    prevClickValueRef.current = clickValue;
    return undefined;
  }, [clickValue]);

  // Brief prestige flash animation on the coin counter
  useEffect(() => {
    if (prestigeFlashTick === 0) return undefined;
    setIsPrestigeFlashing(false);
    const raf = requestAnimationFrame(() => setIsPrestigeFlashing(true));
    return () => cancelAnimationFrame(raf);
  }, [prestigeFlashTick]);

  const triggerClickAt = (x, y) => {
    const earned = onCoinClick();
    const label =
      earned >= 1000 ? `+${formatCompactNumber(earned)}` : `+${Math.round(earned)}`;

    const jitterX = (Math.random() - 0.5) * 10;
    const jitterY = (Math.random() - 0.5) * 6;
    const driftX = Math.round((Math.random() - 0.5) * 34);

    const nextEffect = {
      id: ++effectIdRef.current,
      x: x + jitterX,
      y: y + jitterY,
      driftX,
      label,
    };

    setClickEffects((prev) => [...prev.slice(-(MAX_ACTIVE_EFFECTS - 1)), nextEffect]);

    if (coinRef.current) {
      coinRef.current.classList.remove('pulse-animation');
      void coinRef.current.offsetWidth;
      coinRef.current.classList.add('pulse-animation');
    }
  };

  const handleClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    triggerClickAt(event.clientX - rect.left, event.clientY - rect.top);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const rect = event.currentTarget.getBoundingClientRect();
      triggerClickAt(rect.width / 2, rect.height / 2);
    }
  };

  const removeEffect = (id) => {
    setClickEffects((prev) => prev.filter((effect) => effect.id !== id));
  };

  return (
    <div className="click-area">
      <h1
        ref={coinRef}
        role="button"
        tabIndex={0}
        aria-label={`Earn coins. Current balance $${formatNumber(coins)}`}
        className={`coin-value tabular-nums${isPrestigeFlashing ? ' prestige-flash' : ''}`}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onAnimationEnd={(event) => {
          if (event.animationName === 'prestigeFlash') {
            setIsPrestigeFlashing(false);
          }
        }}
      >
        ${formatNumber(coins)}

        {clickEffects.map((effect) => (
          <span
            key={effect.id}
            className="click-effect tabular-nums"
            style={{
              left: `${effect.x}px`,
              top: `${effect.y}px`,
              '--drift-x': `${effect.driftX}px`,
            }}
            onAnimationEnd={() => removeEffect(effect.id)}
          >
            {effect.label}
          </span>
        ))}
      </h1>

      <div className="income-readout tabular-nums">
        <span
          className={`income-readout__item${cpsPop ? ' stat-pop' : ''}`}
          onAnimationEnd={() => setCpsPop(false)}
        >
          per second: <strong>${formatNumber(coinsPerSecond)}</strong>
        </span>
        <span className="income-readout__divider" aria-hidden="true">
          ·
        </span>
        <span
          className={`income-readout__item${clickValPop ? ' stat-pop' : ''}`}
          onAnimationEnd={() => setClickValPop(false)}
        >
          per click: <strong>${formatNumber(clickValue)}</strong>
        </span>
      </div>
    </div>
  );
}

export default ClickArea;
