'use client';

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import StylesAction from '@/styles/components/FloatingAction.module.css';
import { Document, Page, pdfjs } from 'react-pdf';

import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import { Button, Typography } from '@mui/material';

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js`;

function CustomerDocumentPreviewViewer() {
  const customerActiveDocument = useSelector((state) => state?.document?.activeCustomerDocument);

  const [numPages, setNumPages] = useState(null);

  const [scale, setScale] = useState(1);

  const pdfUrl = customerActiveDocument?.rawData?.mediaId?.url;

  const onLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  const zoomIn = () => {
    setScale((prev) => Math.min(prev + 0.2, 3));
  };

  const zoomOut = () => {
    setScale((prev) => Math.max(prev - 0.2, 0.5));
  };

  const resetZoom = () => {
    setScale(1);
  };

  if (!pdfUrl) return null;
  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column'
      }}>
      {/* Toolbar */}

      {/* PDF Viewer */}
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          padding: 20,
          background: '#F5F5F5'
        }}>
        <Document
          file={pdfUrl}
          onLoadSuccess={onLoadSuccess}
          loading={
            <Typography as="p" variant="h6">
              Loading PDF...
            </Typography>
          }
          error={
            <Typography as="p" variant="h6">
              Failed to load PDF
            </Typography>
          }>
          {Array.from(new Array(numPages), (_, index) => (
            <div
              key={index}
              style={{
                marginBottom: 20,
                display: 'flex',
                justifyContent: 'center'
              }}>
              <Page
                pageNumber={index + 1}
                scale={scale}
                renderTextLayer={false}
                renderAnnotationLayer={false}
              />
            </div>
          ))}
        </Document>
      </div>

      <div className={StylesAction.floating_menu_wrapper}>
        <div className={StylesAction.floating_menu}>
          {/* ADDITION */}
          <div className={StylesAction.action}>
            <Button
              size="small"
              variant="transparent"
              onClick={zoomIn}
              style={{ cursor: 'pointer' }}>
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
              onClick={zoomOut}
              style={{ cursor: 'pointer' }}>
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
          <div className={StylesAction.action}>
            <Button
              size="small"
              variant="transparent"
              onClick={resetZoom}
              style={{ cursor: 'pointer' }}>
              <Typography color={'#fff'}>Reset</Typography>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CustomerDocumentPreviewViewer;
