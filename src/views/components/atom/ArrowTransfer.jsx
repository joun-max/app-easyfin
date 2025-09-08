// ArrowTransfer.jsx
import React from 'react';

const ArrowTransfer = ({ color = '#38bdf8', speed = '1.8s', arrowWidth = 96 }) => {
  const arrowW = `${arrowWidth}px`;

  return (
    <div
      className="arrow-wrap"
      role="img"
      aria-label="File transfer arrow moving from left to right"
      style={{
        ['--color']: color,
        ['--speed']: speed,
        ['--arrow-w']: arrowW,
        ['--gap']: '8px'
      }}>
      <style>{`
        /* defaults (can be overridden via inline vars above) */
        :root{
          --bg: #0f1724;
        }

        .arrow-wrap{
          // width: min(760px, 88vw);
          height: 120px;
          padding: 12px;
          box-sizing: border-box;
          position: relative;
          overflow: hidden;
          border-radius: 10px;
          // background: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(0,0,0,0.03));
          // box-shadow: 0 6px 20px rgba(2,6,23,0.6);
          // background-color: var(--bg);
        }

        .track{
          position: absolute;
          left: var(--gap);
          right: var(--gap);
          top: 50%;
          height: 2px;
          transform: translateY(-50%);
          background: rgba(255,255,255,0.06);
          border-radius: 2px;
        }

        /* moving group anchored at left gap and translated across the width */
        .fly{
          position: absolute;
          left: var(--gap);           /* anchor at left gap */
          top: 50%;
          transform: translateX(0) translateY(-50%);
          display: flex;
          gap: 10px;
          align-items: center;
          pointer-events: none;
          will-change: transform;
          animation: move var(--speed) cubic-bezier(.15,.8,.2,1) infinite;
        }

        /* animate the small trailing dots (they live left of the arrow in DOM so they become the trail) */
        .trail{
          display:inline-block;
          width:8px;
          height:8px;
          border-radius:50%;
          background: linear-gradient(90deg, rgba(255,255,255,0.18), var(--color));
          opacity: 0.9;
          transform: translateX(0);
          animation: trail-move calc(var(--speed) * 0.6) linear infinite;
        }
        .trail.t2{ animation-delay: calc(var(--speed) * -0.06); transform: scale(.92); }
        .trail.t3{ animation-delay: calc(var(--speed) * -0.12); transform: scale(.84); }

        .arrow-svg{
          width: var(--arrow-w);
          height: 36px;
          display:block;
        }
        .arrow-svg .shaft{
          stroke: var(--color);
          stroke-width: 4;
          stroke-linecap: round;
          fill: none;
        }
        .arrow-svg .head{
          fill: var(--color);
          stroke: none;
        }

        /* translate from left anchor to (container width - gap - arrow width) */
        @keyframes move {
          0%   { transform: translateX(0) translateY(-50%); opacity: 1; }
          92%  { transform: translateX(calc(100% - var(--gap) - var(--arrow-w))) translateY(-50%); opacity: 1; }
          99%  { opacity: 0.65; }
          100% { transform: translateX(calc(100% - var(--gap) - var(--arrow-w))) translateY(-50%); opacity: 0; }
        }

        @keyframes trail-move {
          0%   { transform: translateX(0); opacity: 0.95; }
          50%  { transform: translateX(-6px); opacity: .6; }
          100% { transform: translateX(-12px); opacity: .1; }
        }

        @media (max-width:520px){
          .arrow-wrap{ height: 100px }
          .arrow-svg{ height: 28px }
        }
      `}</style>

      <div className="track" aria-hidden="true"></div>

      <div className="fly" aria-hidden="true">
        <span className="trail t3" />
        <span className="trail t2" />
        <span className="trail" />

        {/* simple horizontal arrow pointing right */}
        <svg
          className="arrow-svg"
          viewBox="0 0 96 36"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true">
          <path className="shaft" d="M6 18 L70 18" />
          <polygon className="head" points="70,10 90,18 70,26" />
        </svg>
      </div>
    </div>
  );
};

export default ArrowTransfer;
