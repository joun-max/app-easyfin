import { Box, Stack, Typography } from '@mui/material';
import React, { useState, useMemo } from 'react';
import { Board, StatusBoard, CardArea } from '@/@core/components/styledComponents';
import StatusCard from '@/views/components/kanban/StatusCard';
import StatusBoardHeader from '@/views/components/kanban/StatusBoardHeader';
import { SortableContext, useSortable } from '@dnd-kit/sortable';

import { CSS } from '@dnd-kit/utilities';

function BoardLane({
  backgroundColor,
  textColor,
  column,
  deleteColumn,
  updateColumn,
  createTask,
  tasks,
  deleteTask,
  updateTask
}) {
  const tasksIds = useMemo(() => {
    return tasks.map((task) => task._id);
  }, [tasks]);

  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: column,
    data: {
      type: 'Column',
      column
    }
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform)
  };

  if (isDragging) {
    return (
      <StatusBoard
        sx={{ border: '1px solid #7367F0' }}
        ref={setNodeRef}
        style={style}></StatusBoard>
    );
  }

  return (
    <StatusBoard ref={setNodeRef} style={style}>
      <Box>
        <StatusBoardHeader item={column} color={textColor} backgoundColor={backgroundColor} />
      </Box>
      <CardArea>
        <SortableContext items={tasksIds}>
          {tasks.map((task) => (
            <StatusCard
              key={task._id}
              task={task}
              deleteTask={deleteTask}
              updateTask={updateTask}
            />
          ))}
        </SortableContext>
      </CardArea>
    </StatusBoard>
  );
}

export default BoardLane;
