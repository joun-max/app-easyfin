import React, { useEffect, useState } from 'react';
import Styles from '../../../../styles/pages/main.module.css';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ClickAwayListener, Stack, Typography } from '@mui/material';
// import { useClickOutside } from '@mantine/hooks';

const GridList = ({
  doc,
  loading,
  singleLoading,
  activeDocument,
  setActiveDocument,
  documentSeclectionHandler,
  rotateAngle,
  pageWidth,
  gridColumns,
  isDocument,
  index
}) => {
  // Sortable behavior for the category
  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef1,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: doc?.id,
    data: {
      type: 'documentPreviewSortingGrid',
      data: { doc }
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition,
    // opacity: isDragging ? 0.5 : 1,
    cursor: 'grab',
    marginBottom: isDocument && !loading ? '12px' : '24px'
  };

  const dragStyle = {
    transform: isDragging ? CSS.Transform.toString(transform) : 'unset',
    transition: isDragging ? transition : 'unset',
    border: isDragging ? '1px solid var(--mantine-color-brand-5)' : 'unset',
    width: isDragging ? `${pageWidth}%` : 'unset'
  };

  const [imageLoading, setImageLoading] = useState(true);

  return (
    <div
      ref={setSortableRef1}
      {...listeners}
      {...attributes}
      style={isDragging ? { ...dragStyle } : style}
      className="dragable">
      <div className={Styles.page} style={{ width: `${pageWidth}%`, position: 'relative' }}>
        <div
          className={Styles.loading_image}
          style={
            imageLoading || (singleLoading && doc?.id === activeDocument?.id)
              ? { display: 'block' }
              : { display: 'none' }
          }>
          <div className={Styles.loading_animation}></div>
        </div>

        {isDocument && !loading && (
          <Stack
            alignItems="center"
            justifyContent="space-between"
            gap={2}
            sx={{ minHeight: '100px' }}>
            <div style={{ position: 'relative', minHeight: '60px' }}>
              <img
                id={`doc_preview_${doc?.id}`}
                onLoad={() => setImageLoading(false)}
                onClick={() => documentSeclectionHandler(doc)}
                src={doc?.rotationMedia[`_${doc?.rotation}`]?.mediaId?.url}
                alt="page"
                width={100}
                height={100}
                style={
                  singleLoading === doc?.id && !imageLoading
                    ? { display: 'none' }
                    : rotateAngle[doc?.id]
                      ? {
                          display: 'flex'
                          // transform: `rotate(${rotateAngle[doc?.id] ? rotateAngle[doc?.id] : 0}deg)`
                        }
                      : { display: 'flex' }
                }
                className={
                  activeDocument?.id === doc?.id && !imageLoading
                    ? `${Styles.prevImage} ${Styles.selected}`
                    : `${Styles.prevImage} ${Styles.shadow}`
                }
              />
            </div>

            {!imageLoading && (
              <Stack
                direction={'row'}
                align={'center'}
                justify={'center'}
                style={singleLoading === doc?.id ? { display: 'none' } : { display: 'block' }}>
                <Typography fontSize={'13px'} fontWeight={500}>
                  {index + 1}
                </Typography>
              </Stack>
            )}
          </Stack>
        )}
      </div>
    </div>
  );
};

export default React.memo(GridList);
