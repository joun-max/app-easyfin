import React, { useEffect, useState } from 'react';
import Styles from '../../../../styles/pages/main.module.css';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Flex, Stack, Text } from '@mantine/core';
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
  clickAwayHandler,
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

  //   const { setNodeRef: setDropableRef, isOver } = useDroppable({
  //     id: `customerSlotDocument:${id}`,
  //     data: {
  //       categoryId,
  //       accepts: ["slotGroup:presents:uploadedDocument"],
  //     },
  //   });

  // const ref = useClickOutside(() => clickAwayHandler());

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: 'grab',
    marginBottom: isDocument && !loading ? '12px' : '24px'
  };

  const [imageLoading, setImageLoading] = useState(true);

  //   const isHighlighted = isOver || active === id;
  return (
    <div ref={setSortableRef1} {...listeners} {...attributes} style={style} className="dragable">
      <div className={Styles.page} style={{ width: `${pageWidth}%`, position: 'relative' }}>
        <div
          className={Styles.loading_image}
          style={
            imageLoading || (singleLoading && doc?.id === activeDocument?.id)
              ? { display: 'block', position: 'absolute', top: 0 }
              : { display: 'none' }
          }>
          <div className={Styles.loading_animation}></div>
        </div>

        {isDocument && !loading && (
          <Stack align="center" justify="center" gap={"xs"}>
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
                        display: 'flex',
                        transform: `rotate(${rotateAngle[doc?.id] ? rotateAngle[doc?.id] : 0}deg)`
                      }
                    : { display: 'flex' }
              }
              className={
                activeDocument?.id === doc?.id && !imageLoading
                  ? `${Styles.prevImage} ${Styles.selected}`
                  : `${Styles.prevImage} ${Styles.shadow}`
              }
            />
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

export default GridList;
