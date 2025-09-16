import React, { useEffect, useState } from 'react';
import Styles from '@/styles/pages/main.module.css';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Checkbox, Flex, Stack, Text } from '@mantine/core';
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
          <Stack align="center" justify="center" gap={'xs'}>
            <div style={{ position: 'relative', minHeight: '60px' }}>
              <Checkbox
                style={{ position: 'absolute', top: '3px', left: '3px' }}
                size="xs"
                checked={activeDocument.includes(doc?._id)}
              />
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
              <Flex
                direction={'row'}
                align={'center'}
                justify={'center'}
                style={singleLoading === doc?.id ? { display: 'none' } : { display: 'block' }}>
                <Text mt={10}>{index + 1}</Text>
              </Flex>
            )}
          </Stack>
        )}
      </div>
    </div>
  );
};

export default React.memo(GridList);
