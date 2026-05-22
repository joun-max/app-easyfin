import React from 'react';
import StylesAction from '@/styles/components/FloatingAction.module.css';
import { Button, CircularProgress } from '@mui/material';

const FloatingAction = ({
  handleIncreament,
  handleDecrement,
  handleRotateToLeft,
  handleRotateToRight,
  activeDocument,
  pageWidth,
  gridColumns,
  rotateAngle,
  deleteAction,
  archive = false,
  restoreHandler,
  downloadLoading,
  downloadPage
}) => {
  return (
    <div className={StylesAction.floating_menu_wrapper}>
      <div className={StylesAction.floating_menu}>
        {archive && (
          <div className={StylesAction.action}>
            <Button
              size="small"
              variant="transparent"
              onClick={restoreHandler}
              // c={'#fff'}
              sx={
                activeDocument && Array.isArray(activeDocument) && activeDocument.length === 0
                  ? { cursor: 'not-allowed' }
                  : { cursor: 'pointer', color: '#fff' }
              }>
              Restore
            </Button>
          </div>
        )}
        {!archive && (
          <>
            <div className={StylesAction.action}>
              <Button
                size="small"
                variant="transparent"
                onClick={handleRotateToRight}
                style={!activeDocument ? { cursor: 'not-allowed' } : { cursor: 'pointer' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="0 0 24 24">
                  <g className="rotate-right-outline">
                    <g fill="currentColor" fillRule="evenodd" className="Vector" clipRule="evenodd">
                      <path d="M12 6.05c-3.869 0-7 3.126-7 6.975C5 16.875 8.131 20 12 20s7-3.126 7-6.975a6.9 6.9 0 0 0-.673-2.987a1 1 0 0 1 1.806-.86A8.9 8.9 0 0 1 21 13.024C21 17.985 16.968 22 12 22s-9-4.015-9-8.975s4.032-8.974 9-8.974c1.24 0 2.425.25 3.502.705l-.777 1.843A7 7 0 0 0 12 6.05"></path>
                      <path d="M13.806 2.233a.857.857 0 0 1 1.15.385l1.332 2.683c.267.537.046 1.19-.493 1.456l-2.691 1.329a.857.857 0 1 1-.758-1.536L14.47 5.5l-1.053-2.118a.857.857 0 0 1 .388-1.149Z"></path>
                    </g>
                  </g>
                </svg>
              </Button>
            </div>
            <div className={StylesAction.action}>
              <Button
                size="small"
                variant="transparent"
                onClick={handleRotateToLeft}
                style={!activeDocument ? { cursor: 'not-allowed' } : { cursor: 'pointer' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="0 0 24 24">
                  <g className="rotate-left-outline">
                    <g fill="currentColor" fillRule="evenodd" className="Vector" clipRule="evenodd">
                      <path d="M12 6.05c3.869 0 7 3.126 7 6.975C19 16.875 15.869 20 12 20s-7-3.126-7-6.975c0-1.07.242-2.083.673-2.987a1 1 0 0 0-1.806-.86A8.9 8.9 0 0 0 3 13.024C3 17.985 7.032 22 12 22s9-4.015 9-8.975s-4.032-8.974-9-8.974c-1.24 0-2.425.25-3.502.705l.777 1.843A7 7 0 0 1 12 6.05"></path>
                      <path d="M10.194 2.233a.857.857 0 0 0-1.15.385L7.713 5.301a1.086 1.086 0 0 0 .493 1.456l2.691 1.329a.857.857 0 1 0 .758-1.536L9.53 5.5l1.053-2.118a.857.857 0 0 0-.388-1.149Z"></path>
                    </g>
                  </g>
                </svg>
              </Button>
            </div>
          </>
        )}
        {/* ADDITION */}
        <div className={StylesAction.action}>
          <Button
            size="small"
            variant="transparent"
            onClick={handleIncreament}
            style={pageWidth === 160 ? { cursor: 'not-allowed' } : { cursor: 'pointer' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="0 0 24 24">
              <g className="plus-outline">
                <g fill="currentColor" fillRule="evenodd" className="Vector" clipRule="evenodd">
                  <path d="M12 3a1 1 0 0 1 1 1v16a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1"></path>
                  <path d="M21 12a1 1 0 0 1-1 1H4a1 1 0 1 1 0-2h16a1 1 0 0 1 1 1"></path>
                </g>
              </g>
            </svg>
          </Button>
        </div>

        {/* SUBTRACTION */}
        <div className={StylesAction.action}>
          <Button
            size="small"
            variant="transparent"
            onClick={handleDecrement}
            style={gridColumns === 6 ? { cursor: 'not-allowed' } : { cursor: 'pointer' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="0 0 24 24">
              <g className="minus-outline">
                <path
                  fill="currentColor"
                  fillRule="evenodd"
                  d="M21 12a1 1 0 0 1-1 1H4a1 1 0 1 1 0-2h16a1 1 0 0 1 1 1"
                  className="Vector"
                  clipRule="evenodd"></path>
              </g>
            </svg>{' '}
          </Button>
        </div>

        {!archive && (
          <div className={StylesAction.action}>
            <Button
              size="small"
              variant="transparent"
              style={!activeDocument ? { cursor: 'not-allowed' } : { cursor: 'pointer' }}
              onClick={deleteAction}>
              <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="0 0 24 24">
                <g className="trash-outline">
                  <g fill="currentColor" fillRule="evenodd" className="Vector" clipRule="evenodd">
                    <path d="M4.917 6.003a1 1 0 0 1 1.08.914l.849 10.248A2 2 0 0 0 8.839 19h6.322a2 2 0 0 0 1.993-1.835l.85-10.248a1 1 0 0 1 1.993.166l-.85 10.247A4 4 0 0 1 15.162 21H8.84a4 4 0 0 1-3.987-3.67l-.85-10.247a1 1 0 0 1 .914-1.08"></path>
                    <path d="M3 7a1 1 0 0 1 1-1h16a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1m7 2a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0v-6a1 1 0 0 1 1-1m4 0a1 1 0 0 1 1 1v4a1 1 0 1 1-2 0v-4a1 1 0 0 1 1-1"></path>
                    <path d="M10.441 5a1 1 0 0 0-.948.684l-.544 1.632a1 1 0 1 1-1.898-.632l.544-1.633A3 3 0 0 1 10.441 3h3.117a3 3 0 0 1 2.846 2.051l.545 1.633a1 1 0 0 1-1.898.632l-.544-1.632A1 1 0 0 0 13.56 5h-3.117Z"></path>
                  </g>
                </g>
              </svg>
            </Button>
          </div>
        )}
        {(activeDocument || downloadLoading) && (
          <div className={StylesAction.action}>
            {downloadLoading ? (
              <Button size="small" variant="transparent">
                <CircularProgress size={15} sx={{ color: '#fff', animation: 'unset' }} />
              </Button>
            ) : (
              <Button
                size="small"
                variant="transparent"
                onClick={activeDocument ? () => downloadPage() : () => {}}
                style={activeDocument ? { cursor: 'pointer' } : { cursor: 'not-allowed' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="0 0 24 24">
                  <g
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}>
                    <path d="M12 15V3m9 12v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <path d="m7 10l5 5l5-5"></path>
                  </g>
                </svg>
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FloatingAction;
