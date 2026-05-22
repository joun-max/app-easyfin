import React, { useEffect, useState } from 'react';
import Styles from '@/styles/pages/main.module.css';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Checkbox, Stack, Typography } from '@mui/material';
// import { Checkbox, Flex, Stack, Text } from '@mantine/core';
// import { useClickOutside } from '@mantine/hooks';

const GridList = ({
  doc,
  loading,
  singleLoading,
  activeDocument,
  documentSeclectionHandler,
  rotateAngle,
  pageWidth,
  gridColumns,
  isDocument,
  index
}) => {
  const [imageLoading, setImageLoading] = useState(true);

  return (
    <div className="dragable">
      <div className={Styles.page} style={{ width: `${pageWidth}%`, position: 'relative' }}>
        <div
          className={Styles.loading_image}
          style={
            imageLoading || (singleLoading && activeDocument.includes(doc?.id))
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
            sx={{ minHeight: '120px' }}>
            {activeDocument.includes(doc?._id) ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14px"
                height="14px"
                viewBox="0 0 32 32"
                style={{ position: 'absolute', top: '2px', top: '2px' }}>
                <path
                  fill="currentColor"
                  d="M26 4H6a2 2 0 0 0-2 2v20a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2M6 26V6h20v20Z"></path>
                <path
                  fill="currentColor"
                  d="m14 21.5l-5-4.96L10.59 15L14 18.35L21.41 11L23 12.58z"></path>
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14px"
                height="14px"
                viewBox="0 0 32 32"
                style={{ position: 'absolute', top: '2px', top: '2px' }}>
                <path
                  fill="currentColor"
                  d="M26 4H6a2 2 0 0 0-2 2v20a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2M6 26V6h20v20Z"></path>
              </svg>
            )}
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
                  activeDocument.includes(doc?.id) && !imageLoading
                    ? `${Styles.prevImage} ${Styles.selected}`
                    : `${Styles.prevImage} ${Styles.shadow}`
                }
              />
            </div>

            {!imageLoading && (
              <Stack direction={'row'} alignItems={'center'} justifyContent={'center'}>
                <Typography>{index + 1}</Typography>
              </Stack>
            )}
          </Stack>
        )}
      </div>
    </div>
  );
};

export default React.memo(GridList);
