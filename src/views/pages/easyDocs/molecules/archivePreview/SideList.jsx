import React from 'react';
import Styles from '@/styles/pages/main.module.css';
import { useSortable } from '@dnd-kit/sortable';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import ScrollIntoView from 'react-scroll-into-view';
import Image from 'next/image';
import { Typography } from '@mui/material';

const SideList = ({ doc, loading, isDocument, index, totalDoc }) => {
  const [imageLoading, setImageLoading] = React.useState(true);
  // Sortable behavior for the category

  // const [imageLoading, setImageLoading] = useState(true);

  //   const isHighlighted = isOver || active === id;

  return (
    <div className={Styles.doc_pages_of_view_thumbnail} style={{ padding: '0.35rem', margin: 0 }}>
      <div
        className={Styles.loading_image}
        style={loading || imageLoading ? { display: 'block' } : { display: 'none' }}>
        <div className={Styles.loading_animation}></div>
      </div>
      {isDocument && !loading && (
        <ScrollIntoView selector={`#doc_preview_${doc?._id}`}>
          <div
            style={{
              maxHeight: '150px',
              minHeight: '60px',
              position: 'relative',
              cursor: 'pointer'
            }}>
            <Image
              onLoad={() => setImageLoading(false)}
              src={doc?.rotationMedia[`_${doc?.rotation}`]?.mediaId?.url}
              alt={doc?.mediaId?.name}
              fill={1}
              objectFit="contain"
            />
          </div>
          <div className={Styles.prev_image_caption}>
            <Typography
              className={Styles.prev_image_caption}
              style={{ margin: 0, fontSize: '13px', fontWeight: 500 }}>
              {index + 1} von {totalDoc}
            </Typography>
          </div>
        </ScrollIntoView>
      )}
    </div>
  );
};

export default SideList;
