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
import { loanApplicationKanbanViewApi } from '@/services/api/private';
import { toast, ToastContainer } from 'react-toastify';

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
  }, []);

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

  return (
    <>
      {loading && (
        <Stack direction="column" alignItems="center" height={'60vh'}>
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
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        pauseOnHover
      />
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
    console.log('delete tasks');
    const newTasks = tasks.filter((task) => task.id !== id);
    setTasks(newTasks);
  }

  function updateTask(id, content) {
    console.log('update tasks');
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
    console.log('delete column');
    const filteredColumns = columns.filter((col) => col.id !== id);
    setColumns(filteredColumns);

    const newTasks = tasks.filter((t) => t.columnId !== id);
    setTasks(newTasks);
  }

  function updateColumn(id, title) {
    console.log('update column');
    const newColumns = columns.map((col) => {
      if (col.id !== id) return col;
      return { ...col, title };
    });

    setColumns(newColumns);
  }

  function onDragStart(event) {
    if (event.active.data.current?.type === 'Column') {
      setActiveColumn(event.active.data.current.column);
      return;
    }

    if (event.active.data.current?.type === 'Task') {
      console.log('drag starts', event.active.data.current.task);

      setActiveTask(event.active.data.current.task);
      return;
    }
  }

  function onDragEnd(event) {
    setActiveColumn(null);
    setActiveTask(null);

    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveAColumn = active.data.current?.type === 'Column';
    if (!isActiveAColumn) return;

    console.log('DRAG END');

    setColumns((columns) => {
      const activeColumnIndex = columns.findIndex((col) => col.id === activeId);

      const overColumnIndex = columns.findIndex((col) => col.id === overId);

      return arrayMove(columns, activeColumnIndex, overColumnIndex);
    });
  }

  function onDragOver(event) {
    const { active, over } = event;
    if (!over) return;
    console.log('event over', event);

    const activeId = active.id;
    const overId = over.id;
    const stageKey = active.data.current.task.stage;

    if (activeId === overId) return;

    const isActiveATask = active.data.current?.type === 'Task';
    const isOverATask = over.data.current?.type === 'Task';

    if (!isActiveATask) return;

    // Im dropping a Task over another Task
    if (isActiveATask && isOverATask) {
      setTasks((tasks) => {
        // debugger;
        const activeIndex = tasks[stageKey].findIndex((t) => t._id === activeId);
        const overIndex = tasks[stageKey].findIndex((t) => t._id === overId);
        console.log('over same column task', stageKey, activeIndex, activeId, overId, overIndex);
        if (
          activeIndex >= 0 &&
          overIndex >= 0 &&
          tasks[stageKey][activeIndex].stage != tasks[stageKey][overIndex].stage
        ) {
          tasks[stageKey] = arrayMove(tasks[stageKey], activeIndex, overIndex - 1);
          return tasks;
        }
        tasks[stageKey] = arrayMove(tasks[stageKey], activeIndex, overIndex);
        return tasks;
      });
    }

    const isOverAColumn = over.data.current?.type === 'Column';

    // Im dropping a Task over a column
    if (isActiveATask && isOverAColumn) {
      setTasks((tasks) => {
        const activeIndex = tasks[stageKey].findIndex((t) => t._id === activeId);
        console.log('over column', stageKey, overId, activeIndex);
        tasks[stageKey][activeIndex].stage = overId;
        tasks[overId].push(tasks[stageKey][activeIndex]);
        let tasksss = tasks[stageKey].filter((item, index) => item._id !== activeId);
        console.log(tasksss);
        tasks[stageKey] = tasksss;
        return tasks;
      });
    }
  }

  // Function to move a task between categories
  const moveTaskBetweenCategories = (
    tasks,
    fromCategory,
    toCategory,
    taskIndex,
    toIndex = null
  ) => {
    const taskToMove = tasks[fromCategory][taskIndex];

    // Remove task from the source category
    const updatedFromCategory = tasks[fromCategory].filter((_, index) => index !== taskIndex);

    // Insert task into the target category
    const updatedToCategory = [...tasks[toCategory]];
    if (toIndex !== null) {
      updatedToCategory.splice(toIndex, 0, taskToMove);
    } else {
      updatedToCategory.push(taskToMove);
    }

    return {
      ...tasks,
      [fromCategory]: updatedFromCategory,
      [toCategory]: updatedToCategory
    };
  };
}
function generateId() {
  /* Generate a random number between 0 and 10000 */
  return Math.floor(Math.random() * 10001);
}

export default KanbanBoard;
