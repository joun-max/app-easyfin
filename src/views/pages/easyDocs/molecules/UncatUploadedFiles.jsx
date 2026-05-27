import React from 'react';
import styles from '@/styles/components/slot.module.css';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Stack, Typography } from '@mui/material';

const UncatUploadedFiles = ({ type, documentName, id, activeDoc, clickHandler }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useDraggable({
    id: `slotGroup:presents:uploadedDocument:${id}`,
    data: {
      type: 'slotGroup:presents:uploadedDocument',
      docId: id,
      docType: type,
      docName: documentName
    }
  });

  const style = {
    // transform: CSS.Transform.toString(transform),
    transition,
    cursor: 'grab',
    opacity: isDragging ? 0.4 : 1
  };

  const iconType = () => {
    switch (type) {
      case 'image/png':
      case 'image/jpg':
      case 'image/jpeg':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 512 512">
            <path
              fill="#333"
              d="M0 96c0-35.3 28.7-64 64-64h384c35.3 0 64 28.7 64 64v320c0 35.3-28.7 64-64 64H64c-35.3 0-64-28.7-64-64zm323.8 106.5c-4.5-6.6-11.9-10.5-19.8-10.5s-15.4 3.9-19.8 10.5l-87 127.6l-26.5-33.1c-4.6-5.7-11.5-9-18.7-9s-14.2 3.3-18.7 9l-64 80c-5.8 7.2-6.9 17.1-2.9 25.4S78.8 416 88 416h336c8.9 0 17.1-4.9 21.2-12.8s3.6-17.4-1.4-24.7zM112 192a48 48 0 1 0 0-96a48 48 0 1 0 0 96"
              strokeWidth={13}
              stroke="#333"></path>
          </svg>
        );
        break;
      case 'application/pdf':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 512 512">
            <path
              fill="#333"
              d="M0 64C0 28.7 28.7 0 64 0h160v128c0 17.7 14.3 32 32 32h128v144H176c-35.3 0-64 28.7-64 64v144H64c-35.3 0-64-28.7-64-64zm384 64H256V0zM176 352h32c30.9 0 56 25.1 56 56s-25.1 56-56 56h-16v32c0 8.8-7.2 16-16 16s-16-7.2-16-16V368c0-8.8 7.2-16 16-16m32 80c13.3 0 24-10.7 24-24s-10.7-24-24-24h-16v48zm96-80h32c26.5 0 48 21.5 48 48v64c0 26.5-21.5 48-48 48h-32c-8.8 0-16-7.2-16-16V368c0-8.8 7.2-16 16-16m32 128c8.8 0 16-7.2 16-16v-64c0-8.8-7.2-16-16-16h-16v96zm80-112c0-8.8 7.2-16 16-16h48c8.8 0 16 7.2 16 16s-7.2 16-16 16h-32v32h32c8.8 0 16 7.2 16 16s-7.2 16-16 16h-32v48c0 8.8-7.2 16-16 16s-16-7.2-16-16z"
              strokeWidth={13}
              stroke="#333"></path>
          </svg>
        );
        break;

      default:
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 512 512">
            <path
              fill="#333"
              d="M0 64C0 28.7 28.7 0 64 0h160v128c0 17.7 14.3 32 32 32h128v144H176c-35.3 0-64 28.7-64 64v144H64c-35.3 0-64-28.7-64-64zm384 64H256V0zM176 352h32c30.9 0 56 25.1 56 56s-25.1 56-56 56h-16v32c0 8.8-7.2 16-16 16s-16-7.2-16-16V368c0-8.8 7.2-16 16-16m32 80c13.3 0 24-10.7 24-24s-10.7-24-24-24h-16v48zm96-80h32c26.5 0 48 21.5 48 48v64c0 26.5-21.5 48-48 48h-32c-8.8 0-16-7.2-16-16V368c0-8.8 7.2-16 16-16m32 128c8.8 0 16-7.2 16-16v-64c0-8.8-7.2-16-16-16h-16v96zm80-112c0-8.8 7.2-16 16-16h48c8.8 0 16 7.2 16 16s-7.2 16-16 16h-32v32h32c8.8 0 16 7.2 16 16s-7.2 16-16 16h-32v48c0 8.8-7.2 16-16 16s-16-7.2-16-16z"
              strokeWidth={13}
              stroke="#333"></path>
          </svg>
        );
        break;
    }
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <div
        className="uncat_files"
        onClick={() => {
          clickHandler(id);
        }}
        style={
          activeDoc === id
            ? { border: '1px solid #1a83cb', backgroundColor: '#dfedf7' }
            : { border: '1px solid transparent' }
        }>
        <Stack justifyContent="center" id={id}>
          <Stack direction={'row'} alignItems={'center'} gap={2}>
            <Stack>{iconType()}</Stack>
            <Typography fontSize={'11px'}>{documentName}</Typography>
          </Stack>
        </Stack>
      </div>
    </div>
  );
};

export default UncatUploadedFiles;
