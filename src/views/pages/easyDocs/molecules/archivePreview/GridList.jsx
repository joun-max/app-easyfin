import React, { useEffect, useState } from 'react';
import Styles from '@/styles/pages/main.module.css';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Box, Checkbox, Stack, Typography } from '@mui/material';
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
            sx={{ minHeight: '100px' }}>
            <Box onClick={() => documentSeclectionHandler(doc)} sx={{ cursor: 'pointer' }}>
              {activeDocument.includes(doc?._id) ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="1em"
                  height="1em"
                  viewBox="0 0 32 32"
                  style={{ position: 'absolute', top: '14px', left: '3px', zIndex: 1 }}>
                  <path
                    fill="#1a83cb"
                    d="M26 4H6a2 2 0 0 0-2 2v20a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2M14 21.5l-5-4.957L10.59 15L14 18.346L21.409 11L23 12.577Z"></path>
                  <path
                    fill="none"
                    d="m14 21.5l-5-4.957L10.59 15L14 18.346L21.409 11L23 12.577Z"></path>
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14px"
                  height="14px"
                  viewBox="0 0 32 32"
                  style={{ position: 'absolute', top: '14px', left: '3px', zIndex: 1 }}>
                  <path
                    fill="rgb(189, 189, 189)"
                    d="M26 4H6a2 2 0 0 0-2 2v20a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2M6 26V6h20v20Z"></path>
                </svg>
              )}
            </Box>
            <div style={{ position: 'relative', minHeight: '60px' }}>
              <img
                id={`doc_preview_${doc?._id}`}
                onLoad={() => setImageLoading(false)}
                onClick={() => documentSeclectionHandler(doc)}
                src={doc?.rotationMedia[`_${doc?.rotation}`]?.mediaId?.url}
                alt="page"
                width={100}
                height={100}
                style={
                  singleLoading === doc?.id && !imageLoading
                    ? { display: 'none', boxShadow: '0 0px 5px 0px #c3c3c3 !important' }
                    : rotateAngle[doc?.id]
                      ? {
                          display: 'flex',
                          boxShadow: '0 0px 5px 0px #c3c3c3 !important'
                          // transform: `rotate(${rotateAngle[doc?.id] ? rotateAngle[doc?.id] : 0}deg)`
                        }
                      : { display: 'flex', boxShadow: '0 0px 5px 0px #c3c3c3 !important' }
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
