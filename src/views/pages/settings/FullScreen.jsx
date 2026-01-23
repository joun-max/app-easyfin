import { useCallback, useRef } from 'react';
import { Panel } from '@xyflow/react';

export function FullscreenControl() {
  const wrapperRef = useRef(null);

  const toggleFullscreen = useCallback(() => {
    const el = wrapperRef.current;

    if (!document.fullscreenElement) {
      el?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, []);

  return (
    <Panel position="top-right">
      <button
        onClick={toggleFullscreen}
        style={{
          padding: '6px 10px',
          borderRadius: 6,
          border: '1px solid #ccc',
          background: '#fff',
          cursor: 'pointer',
          fontSize: 12
        }}>
        ⛶ Fullscreen
      </button>
    </Panel>
  );
}
