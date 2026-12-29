export const MARK = 'M25 75V25H45C55 25 55 45 45 45C58 45 58 75 40 75ZM55 75L65 25L75 75M58 55H72';
const LAYERS = 14;

/** Solid 3D "BA": stacked copies of the mark, turned with CSS 3D. */
export default function Loader({ done }: { done: boolean }) {
  return (
    <div id="load" className={done ? 'go' : undefined} aria-hidden>
      <div className="fly">
        <div className="em">
          {Array.from({ length: LAYERS }, (_, i) => {
            const front = i === LAYERS - 1;
            return (
              <svg key={i} viewBox="0 0 100 100" style={{ transform: `translateZ(${(i - LAYERS / 2) * 2}px)` }}>
                <path d={MARK} stroke={front ? '#efb48a' : `rgb(${52 + i * 8},${34 + i * 5},${28 + i * 3.6})`} />
                {front && <path d="M23 74V23H45M53 74L63.5 23" stroke="#fff6ea" strokeWidth={1.6} />}
              </svg>
            );
          })}
        </div>
      </div>
    </div>
  );
}
