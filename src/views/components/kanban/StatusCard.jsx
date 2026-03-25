import { Box, Card, CardContent, CardHeader, Chip, Typography } from '@mui/material';
import React, { useState } from 'react';
import { StyledCard } from '@/@core/components/styledComponents';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Link from 'next/link';
import { dateFormat, finPurposeTypeMap } from '@/utils/hepler';

function StatusCard({ task, deleteTask, updateTask }) {
  const [mouseIsOver, setMouseIsOver] = useState(false);

  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: task._id,
    data: {
      type: 'Task',
      task
    }
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform)
  };

  const dragStyle = {
    border: '1px solid #7367F0',
    opacity: '0.3',
    height: '105px',
    marginBottom: '12px',
    borderRadius: '0.25rem'
  };

  if (isDragging) {
    return <Box ref={setNodeRef} style={{ ...style, ...dragStyle }}></Box>;
  }

  const getTag = () => {
    let obj = {};
    if (task?.tag === 'new') {
      obj.borderLeft = '2px solid blue';
    } else if (task?.tag === 'todo') {
      obj.borderLeft = '2px solid red';
    } else {
      obj.borderLeft = '2px solid transparent';
    }
    return obj;
  };

  return (
    <StyledCard
      ref={setNodeRef}
      style={{ ...style, ...getTag() }}
      {...attributes}
      {...listeners}
      onMouseEnter={() => {
        setMouseIsOver(true);
      }}
      onMouseLeave={() => {
        setMouseIsOver(false);
      }}>
      {/* <Link href="/easybaufi"> */}
      <Box padding={'12px 0 0 12px'}>
        {task.tag === 'new' && <Chip color="primary" label={task.tag} size="small" />}
      </Box>
      {/* <CardHeader
        sx={{ padding: '0 12px 12px 12px' }}
        title={`${task?.firstName ?? ''} ${task?.lastName ?? ''}`}
      /> */}
      <CardContent>
        <Link href={`/easybaufi/${task._id}`}>
          <Typography
            as="p"
            sx={{ '&:hover': { textDecoration: 'underline' } }}
            variant="h6">{`${task?.firstName ? task?.firstName : 'John'} ${task?.lastName ? task?.lastName : 'doe'}`}</Typography>
        </Link>
        <Typography as="p" variant="subtitle1">
          {finPurposeTypeMap(task?.purpose)}
        </Typography>
      </CardContent>
      {/* </Link> */}
    </StyledCard>
  );
}

export default StatusCard;
