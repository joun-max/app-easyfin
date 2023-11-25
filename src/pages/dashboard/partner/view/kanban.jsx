import { Box, Button, Stack, Typography } from '@mui/material';
import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
    Board,
    StatusBoard,
    CardArea,
} from '@/@core/components/styledComponents';
import {
    DndContext,
    DragEndEvent,
    DragOverEvent,
    DragOverlay,
    DragStartEvent,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { SortableContext, arrayMove } from '@dnd-kit/sortable';
import BoardLane from '@/views/components/kanban/BoardLane';
import StatusCard from '@/views/components/kanban/StatusCard';

const defaultCols = [
    {
        id: 'Anfrage_erstellt',
        title: 'Anfrage erstellt',
    },
    {
        id: 'Selbstauskunft_gestartet',
        title: 'Selbstauskunft gestartet',
    },
    {
        id: 'Selbstauskunft_vollständig',
        title: 'Selbstauskunft vollständig',
    },
    {
        id: 'Finanzierungsvorschläge_erstellt',
        title: 'Finanzierungsvorschläge erstellt',
    },
    {
        id: 'Finanzierung_angefragt',
        title: 'Finanzierung angefragt',
    },
    {
        id: 'Kreditprüfung_eingereicht',
        title: 'Kreditprüfung eingereicht',
    },

];

const defaultTasks = [
    {
        id: '1',
        columnId: 'Anfrage_erstellt',
        content: 'Daniel Stielow',
        tag:'new'
    },
    {
        id: '2',
        columnId: 'Anfrage_erstellt',
        content: 'Yasir Sheikh ',
    },
    {
        id: '3',
        columnId: 'Anfrage_erstellt',
        content: 'Liviu Ganea',
    },
    {
        id: '4',
        columnId: 'Anfrage_erstellt',
        content: 'Benjamin Zimmermann',
    },
    {
        id: '5',
        columnId: 'Anfrage_erstellt',
        content: 'Sonu Saud',
    },
    {
        id: '6',
        columnId: 'Anfrage_erstellt',
        content: 'Jahan Test',
    },
    {
        id: '7',
        columnId: 'Anfrage_erstellt',
        content: 'Marie Pacinella',
    },
    {
        id: '8',
        columnId: 'Selbstauskunft_gestartet',
        content: 'Zana Ibrahim',
    },
    {
        id: '9',
        columnId: 'Selbstauskunft_gestartet',
        content: 'Aylin Hasic',
        tag:'todo'
    },
    {
        id: '10',
        columnId: 'Selbstauskunft_gestartet',
        content: 'Sonu Saud',
    },
    {
        id: '11',
        columnId: 'Selbstauskunft_gestartet',
        content: 'Vasile Marcel Sain',
    },
    {
        id: '12',
        columnId: 'Selbstauskunft_vollständig',
        content: 'Ömer Yaylaci',
    },
    {
        id: '13',
        columnId: 'Selbstauskunft_vollständig',
        content: 'Daniel Bolz',
    },
    {
        id: '13',
        columnId: 'Finanzierungsvorschläge_erstellt',
        content: 'Wildan Nassereddine',
    },
    {
        id: '13',
        columnId: 'Finanzierungsvorschläge_erstellt',
        content: 'Rebecca Hohl',
    },
    {
        id: '13',
        columnId: 'Finanzierung_angefragt',
        content: 'Shiv',
    },
    {
        id: '13',
        columnId: 'Kreditprüfung_eingereicht',
        content: 'John',
    },

];

function Kanban() {
    const [columns, setColumns] = useState(defaultCols);
    const columnsId = useMemo(() => columns.map((col) => col.id), [columns]);

    const [tasks, setTasks] = useState(defaultTasks);

    const [activeColumn, setActiveColumn] = useState(null);

    const [activeTask, setActiveTask] = useState(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 10,
            },
        })
    );

    return (
        <Board>
            <Typography as='h2' mb={2}>Kanban board</Typography>
            <DndContext
                sensors={sensors}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                onDragOver={onDragOver}
            >
               
                    <Stack direction='row' gap={4}>
                        <SortableContext items={columnsId}>
                            {columns.length > 0 &&
                                columns.map((col, index) => {
                                    return (
                                        <BoardLane
                                            key={col.id}
                                            column={col}
                                            deleteColumn={deleteColumn}
                                            updateColumn={updateColumn}
                                            createTask={createTask}
                                            deleteTask={deleteTask}
                                            updateTask={updateTask}
                                            tasks={tasks.filter(
                                                (task) =>
                                                    task.columnId === col.id
                                            )}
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
                                tasks={tasks.filter(
                                    (task) => task.columnId === activeColumn.id
                                )}
                            />
                        )}
                        {console.log("activeTask",activeTask)}
                        {activeTask && (
                            <StatusCard
                                task={activeTask}
                                deleteTask={deleteTask}
                                updateTask={updateTask}
                            ></StatusCard>
                        )}
                    </DragOverlay>,
                    document.body
                )}
            </DndContext>
        </Board>
    );

    function createTask(columnId) {
        const newTask = {
            id: generateId(),
            columnId,
            content: `Task ${tasks.length + 1}`,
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
            title: `Column ${columns.length + 1}`,
        };

        setColumns([...columns, columnToAdd]);
    }

    function deleteColumn(id) {
        const filteredColumns = columns.filter((col) => col.id !== id);
        setColumns(filteredColumns);

        const newTasks = tasks.filter((t) => t.columnId !== id);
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
        if (event.active.data.current?.type === 'Column') {
            setActiveColumn(event.active.data.current.column);
            return;
        }

        if (event.active.data.current?.type === 'Task') {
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
            const activeColumnIndex = columns.findIndex(
                (col) => col.id === activeId
            );

            const overColumnIndex = columns.findIndex(
                (col) => col.id === overId
            );

            return arrayMove(columns, activeColumnIndex, overColumnIndex);
        });
    }

    function onDragOver(event) {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const isActiveATask = active.data.current?.type === 'Task';
        const isOverATask = over.data.current?.type === 'Task';

        if (!isActiveATask) return;

        // Im dropping a Task over another Task
        if (isActiveATask && isOverATask) {
            setTasks((tasks) => {
                const activeIndex = tasks.findIndex((t) => t.id === activeId);
                const overIndex = tasks.findIndex((t) => t.id === overId);

                if (tasks[activeIndex].columnId != tasks[overIndex].columnId) {
                    // Fix introduced after video recording
                    tasks[activeIndex].columnId = tasks[overIndex].columnId;
                    return arrayMove(tasks, activeIndex, overIndex - 1);
                }

                return arrayMove(tasks, activeIndex, overIndex);
            });
        }

        const isOverAColumn = over.data.current?.type === 'Column';

        // Im dropping a Task over a column
        if (isActiveATask && isOverAColumn) {
            setTasks((tasks) => {
                const activeIndex = tasks.findIndex((t) => t.id === activeId);

                tasks[activeIndex].columnId = overId;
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

export default Kanban;
