import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Board, StatusBoard, CardArea } from '@/@core/components/styledComponents';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import { SortableContext, arrayMove } from '@dnd-kit/sortable';
import BoardLane from '@/views/components/kanban/BoardLane';
import StatusCard from '@/views/components/kanban/StatusCard';
import {
  loanApplicationKanbanViewApi,
  loanApplicationOrderApi,
  loanApplicationStageApi
} from '@/services/api/private';
import { toast, ToastContainer } from 'react-toastify';
import { getContrastColor } from '@/utils/hepler';

const defaultCols = [
  {
    id: 'UNBEARBEITETER_LEAD',
    title: 'Unbearbiteter lead'
  },
  {
    id: 'BERATUNG_ANTRAGSTELLER',
    title: 'Beratung antragsteller'
  },
  {
    id: 'LAUFENDER_ANTRAG',
    title: 'Laufender antrag'
  },
  {
    id: 'UNTERSCHRIEBENER_VERTRAG',
    title: 'Unterschriebener vertrag'
  },
  {
    id: 'TEILZAHLUNG_PROVISION',
    title: 'Teilzahlung provision'
  },
  {
    id: 'ERFOLGREICHER_ABSCHLUSS',
    title: 'erfolgreicher abschluss'
  },
  {
    id: 'ANTRAG_ERFOLGLOS',
    title: 'Antrag erfolglos'
  }
];

function KanbanBoard({ q = '', filters = [], rowsPerPage = 25 }) {
  const [columns, setColumns] = useState(defaultCols);
  const [isColumnSortable, setIsColumnSortable] = useState(true);
  const columnsId = useMemo(() => columns.map((col) => col.id), [columns]);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);

  const [activeColumn, setActiveColumn] = useState(null);

  const [activeTask, setActiveTask] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 10
      }
    })
  );

  useEffect(() => {
    getApplicationsKanbanView(0);
  }, [q, filters, rowsPerPage]);

  const getApplicationsKanbanView = async (p) => {
    //mock.restore()

    setLoading(true);
    try {
      loanApplicationKanbanViewApi(p + 1, q, filters, rowsPerPage)
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            setColumns(res.data.workflow.flow);
            setIsColumnSortable(!res.data.workflow.static);
            setTasks(res.data.applications);
          } else {
            toast.error('Failed to fetch loan applications');
          }
        })
        .catch(() => {
          setLoading(false);

          toast.error('Failed to fetch applications', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {
      setLoading(false);
      console.error(error);
      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  const colorCode = {
    UNBEARBEITETER_LEAD: '#4091c9',
    BERATUNG_ANTRAGSTELLER: '#915791',
    LAUFENDER_ANTRAG: '#9266b3',
    UNTERSCHRIEBENER_VERTRAG: '#9b6262',
    TEILZAHLUNG_PROVISION: '#c5c585',
    ERFOLGREICHER_ABSCHLUSS: '#efbd60',
    ANTRAG_ERFOLGLOS: '#8edd8e'
  };

  return (
    <>
      {loading && (
        <Stack direction="column" alignItems="center" height={'60vh'} justifyContent={'center'}>
          <CircularProgress />
        </Stack>
      )}
      {!loading && tasks && (
        <Board>
          <DndContext
            sensors={sensors}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onDragOver={onDragOver}>
            <Stack direction="row" gap={4}>
              <SortableContext items={columns}>
                {columns.length > 0 &&
                  columns.map((col, index) => {
                    return (
                      <BoardLane
                        backgroundColor={colorCode[col]}
                        textColor={getContrastColor(colorCode[col])}
                        key={col}
                        column={col}
                        deleteColumn={deleteColumn}
                        updateColumn={updateColumn}
                        createTask={createTask}
                        deleteTask={deleteTask}
                        updateTask={updateTask}
                        tasks={tasks.filter((task) => task.stage === col)}
                      />
                    );
                  })}
              </SortableContext>
            </Stack>

            {createPortal(
              <DragOverlay>
                {activeColumn && (
                  <BoardLane
                    column={activeColumn}
                    deleteColumn={deleteColumn}
                    updateColumn={updateColumn}
                    createTask={createTask}
                    deleteTask={deleteTask}
                    updateTask={updateTask}
                    tasks={tasks[activeColumn]}
                  />
                )}

                {activeTask && (
                  <StatusCard
                    task={activeTask}
                    deleteTask={deleteTask}
                    updateTask={updateTask}></StatusCard>
                )}
              </DragOverlay>,
              document.body
            )}
          </DndContext>
        </Board>
      )}
    </>
  );

  function createTask(columnId) {
    const newTask = {
      id: generateId(),
      columnId,
      content: `Task ${tasks.length + 1}`
    };

    setTasks([...tasks, newTask]);
  }

  function deleteTask(id) {
    const newTasks = tasks.filter((task) => task.id !== id);
    setTasks(newTasks);
  }

  function updateTask(id, content) {
    const newTasks = tasks.map((task) => {
      if (task.id !== id) return task;
      return { ...task, content };
    });

    setTasks(newTasks);
  }

  function createNewColumn() {
    const columnToAdd = {
      id: generateId(),
      title: `Column ${columns.length + 1}`
    };

    setColumns([...columns, columnToAdd]);
  }

  function deleteColumn(id) {
    const filteredColumns = columns.filter((col) => col.id !== id);
    setColumns(filteredColumns);

    const newTasks = tasks.filter((t) => t.stage !== id);
    setTasks(newTasks);
  }

  function updateColumn(id, title) {
    const newColumns = columns.map((col) => {
      if (col.id !== id) return col;
      return { ...col, title };
    });

    setColumns(newColumns);
  }

  function onDragStart(event) {
    console.log('drah start');
    if (event.active.data.current?.type === 'Column') {
      setActiveColumn(event.active.data.current.column);
      return;
    }

    if (event.active.data.current?.type === 'Task') {
      setActiveTask(event.active.data.current.task);
      return;
    }
  }

  async function onDragEnd(event) {
    console.log('DRSG END', event);
    setActiveColumn(null);
    setActiveTask(null);

    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;
    //  debugger
    const isActiveATask = active.data.current?.type === 'Task';
    // if (activeId === overId) return;

    if (isActiveATask) {
      const activeIndex = tasks.findIndex((t) => t._id === activeId);
      try {
        let res = await loanApplicationStageApi({
          id: tasks[activeIndex]._id,
          stage: tasks[activeIndex].stage
        });
        if (res && res.success) {
          // toast.success('Stage changed successfully');
        } else {
          toast.error('Stage change failed');
        }
      } catch (error) {
        console.error(error);
        toast.error('Somthing went wrong on stage change');
      }

      // setTasks((tasks) => {
      //   tasks[activeIndex].stage = overId;
      //   console.log('DROPPING TASK OVER COLUMN', { activeIndex });
      //   return arrayMove(tasks, activeIndex, activeIndex);
      // });
    }

    const isActiveAColumn = active.data.current?.type === 'Column';

    if (!isActiveAColumn) return;

    console.log('DRAG END');

    setColumns((columns) => {
      const activeColumnIndex = columns.findIndex((col) => col.id === activeId);

      const overColumnIndex = columns.findIndex((col) => col.id === overId);

      return arrayMove(columns, activeColumnIndex, overColumnIndex);
    });
  }

  async function changeOrder(lists) {
    try {
      let res = await loanApplicationOrderApi({ applications: lists });
      if (res && res.success) {
      } else {
        toast.error('Failed to save order');
      }
    } catch (error) {
      console.error(error);
      toast.error('failed to change order');
    }
  }

  async function onDragOver(event) {
    console.log('drafg over');
    const { active, over } = event;
    if (!over) return;
    console.log(event);
    const activeId = active.id;
    const overId = over.id;
    console.log(activeId, overId);
    if (activeId === overId) return;

    const isActiveATask = active.data.current?.type === 'Task';
    const isOverATask = over.data.current?.type === 'Task';

    if (!isActiveATask) return;
    console.log(tasks);
    // Im dropping a Task over another Task
    if (isActiveATask && isOverATask) {
      const activeIndex = tasks.findIndex((t) => t._id === activeId);
      const overIndex = tasks.findIndex((t) => t._id === overId);
      console.log(activeIndex, overIndex);
      setTasks((tasks) => {
        if (tasks[activeIndex].stage != tasks[overIndex].stage) {
          // Fix introduced after video recording
          tasks[activeIndex].stage = tasks[overIndex].stage;
          changeOrder(arrayMove(tasks, activeIndex, overIndex - 1));

          return arrayMove(tasks, activeIndex, overIndex - 1);
        }
        console.log('return', arrayMove(tasks, activeIndex, overIndex));
        changeOrder(arrayMove(tasks, activeIndex, overIndex));
        return arrayMove(tasks, activeIndex, overIndex);
      });
    }

    const isOverAColumn = over.data.current?.type === 'Column';

    // Im dropping a Task over a column
    if (isActiveATask && isOverAColumn) {
      const activeIndex = tasks.findIndex((t) => t._id === activeId);
      // try {
      //   let res = await loanApplicationStageApi({ id: tasks[activeIndex]._id, stage: overId });
      //   if (res && res.success) {
      //     // toast.success('Stage changed successfully');
      //   } else {
      //     toast.error('Stage change failed');
      //   }
      // } catch (error) {
      //   console.error(error);
      //   toast.error('Somthing went wrong on stage change');
      // }

      setTasks((tasks) => {
        tasks[activeIndex].stage = overId;
        console.log('DROPPING TASK OVER COLUMN', { activeIndex });
        return arrayMove(tasks, activeIndex, activeIndex);
      });
    }
  }
}
function generateId() {
  /* Generate a random number between 0 and 10000 */
  return Math.floor(Math.random() * 10001);
}

export default KanbanBoard;
