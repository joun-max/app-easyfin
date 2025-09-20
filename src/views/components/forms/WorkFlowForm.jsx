import {
    Box,
    Button,
    Stack,
    TextField,
    Typography,
    InputAdornment,
    IconButton,
    Divider,
} from '@mui/material';
import React, { Fragment, useState, useCallback } from 'react';
import { Icon } from '@iconify/react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { CSS as cssDndKit } from '@dnd-kit/utilities';
import {
    DndContext,
    MouseSensor,
    TouchSensor,
    useSensor,
    useSensors,
    closestCenter,
} from '@dnd-kit/core';

import {
    SortableContext,
    verticalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { arrayMoveImmutable } from 'array-move';

function WorkFlowForm({
    addWorkflow,
    close,
    activeFlow,
    activeIndex,
    editMethod,
}) {
    const [activeId, setActiveId] = useState(null);
    const [statusName, setStatusName] = useState('');
    const [statusNameError, setStatusNameError] = useState(undefined);
    const initialState = {
        workflowName: '',
        workflowItems: [],
    };
    const Schema = yup.object({
        workflowName: yup.string().required('Field is required'),
    });
    const formik = useFormik({
        initialValues:
            activeIndex || activeIndex === 0 ? activeFlow : initialState,
        validationSchema: Schema,
        onSubmit: (values) => {
            if (activeIndex || activeIndex === 0) {
                editMethod(
                    { ...values, status: activeFlow.status },
                    activeIndex
                );
            } else {
                addWorkflow({ ...values, status: false });
            }
            close(false);
        },
    });

    const sensors = useSensors(
        useSensor(MouseSensor, {
            // Require the mouse to move by 10 pixels before activating.
            // Slight distance prevents sortable logic messing with
            // interactive elements in the handler toolbar component.
            activationConstraint: {
                distance: 10,
            },
        }),
        useSensor(TouchSensor, {
            // Press delay of 250ms, with tolerance of 5px of movement.
            activationConstraint: {
                delay: 250,
                tolerance: 5,
            },
        })
    );

    const addStatusItem = () => {
        let index = formik.values.workflowItems.length;
        if (statusName) {
            formik.setFieldValue(`workflowItems[${index}]`, {
                name: statusName,
                id: index,
            });
            setStatusName('');
        } else {
            setStatusNameError('Field is required');
        }
    };

    const editStatusItem = (val, i) => {
        formik.setFieldValue(`workflowItems[${i}]`, { name: val, id: i });
    };

    const removeStatusItem = (idx) => {
        let arr = formik.values.workflowItems.filter((item, i) => idx !== i);
        formik.setFieldValue(`workflowItems`, arr);
    };

    const getIndex = (id) => formik.values.workflowItems.indexOf(+id);

    const onSortEnd = useCallback(
        ({ oldIndex, newIndex }) => {
            let moved = arrayMoveImmutable(
                formik.values.workflowItems,
                oldIndex,
                newIndex
            );
            
            formik.setFieldValue('workflowItems', moved);
        },
        [formik.values.workflowItems]
    );

    function handleDragEnd(event) {
        const { active, over } = event;

        if (active.id !== over.id) {
            let items = formik.values.workflowItems;
            const oldIndex = active.id;
            const newIndex = over.id;
            let moved = arrayMoveImmutable(
                formik.values.workflowItems,
                oldIndex,
                newIndex
            );
           
            formik.setFieldValue('workflowItems', moved);
        }
    }

    return (
        <div style={{ position: 'relative' }}>
            <Box mb={3}>
                <Typography as='label' variant='subtitle1'>
                    Workflow name
                </Typography>
                <TextField
                    fullWidth
                    name='workflowName'
                    variant='outlined'
                    size='small'
                    value={formik.values.workflowName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={
                        formik.touched.workflowName &&
                        Boolean(formik.errors.workflowName)
                    }
                    helperText={
                        formik.touched.workflowName &&
                        formik.errors.workflowName
                    }
                />
            </Box>
            <Box mb={3}>
                <Typography as='label' variant='subtitle1'>
                    Add workflow item
                </Typography>
                <Stack direction='row'>
                    <TextField
                        fullWidth
                        variant='outlined'
                        size='small'
                        value={statusName}
                        onChange={(e) => setStatusName(e.target.value)}
                        InputProps={{
                            endAdornment: (
                                <IconButton onClick={addStatusItem}>
                                    <Icon icon='carbon:add-filled' />
                                </IconButton>
                            ),
                        }}
                    />
                </Stack>
            </Box>
            {formik.values.workflowItems.length > 0 && (
                <Box mb={3} border={'1px solid #eee'} p={2} mt={5}>
                    <Typography as='p' variant='subtitle2' mb={4}>
                        Status
                    </Typography>
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext
                            items={formik.values.workflowItems}
                            strategy={verticalListSortingStrategy}
                        >
                            {formik.values.workflowItems.map((item, index) => {
                                return (
                                    <StatusItem
                                        key={index}
                                        item={item}
                                        index={index}
                                        activeId={activeId}
                                        edit={editStatusItem}
                                        remove={removeStatusItem}
                                    />
                                );
                            })}
                        </SortableContext>
                    </DndContext>
                </Box>
            )}

            <Box sx={{ position: 'fixed', bottom: '3%', right: '2%' }}>
                <Button variant='contained' onClick={formik.handleSubmit}>
                    Save
                </Button>
            </Box>
        </div>
    );
}

export default WorkFlowForm;

const StatusItem = ({ item, index, edit, remove, activeId }) => {
    const [editmode, setEditmode] = useState(false);
    const id = index;
    const {
        setNodeRef,
        attributes,
        listeners,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id,
    });

    const style = {
        transition,
        transform: cssDndKit.Transform.toString(transform),
    };

    return (
        <Stack
            ref={setNodeRef}
            className={
                activeId === index
                    ? 'sortable-item dragging-dbd-kit'
                    : 'sortable-item'
            }
            direction='row'
            alignItems='center'
            p={2}
            border={'1px solid #ccc'}
            marginBottom={2}
            gap={1}
            style={style}
        >
            <Box borderRight={'1px dotted #aaa'} pr={2}>
                <DragHandle
                    attributes={attributes}
                    listeners={listeners}
                    nref={setNodeRef}
                />
            </Box>
            <Box>
                <Divider orientation='vertical' sx={{ borderColo: '#000' }} />
            </Box>
            <Box>
                {editmode && (
                    <TextField
                        value={item.name}
                        onChange={(e) => edit(e.target.value, index)}
                        variant='standard'
                    />
                )}
                {!editmode && (
                    <Typography as='p' variant='subtitle2'>
                        {item.name}
                    </Typography>
                )}
            </Box>
            <Box marginLeft='auto'>
                {editmode && (
                    <IconButton
                        onClick={() => setEditmode(false)}
                        sx={{ padding: '2px' }}
                    >
                        <Icon icon='tabler:circle-check-filled' width={15} />
                    </IconButton>
                )}
                {!editmode && (
                    <>
                        <IconButton
                            onClick={() => {
                                setEditmode(true);
                            }}
                            sx={{ padding: '2px' }}
                        >
                            <Icon icon='tabler:edit' width={15} />
                        </IconButton>

                        <IconButton
                            onClick={() => remove(index)}
                            sx={{ padding: '2px' }}
                        >
                            <Icon icon='tabler:trash' width={15} />
                        </IconButton>
                    </>
                )}
            </Box>
        </Stack>
    );
};

function DragHandle({ attributes, listeners, nref }) {
    // const { attributes, listeners, ref } = useContext(SortableItemContext);

    return (
        <button
            className='DragHandle'
            {...attributes}
            {...listeners}
            ref={nref}
        >
            <Icon icon='carbon:drag-vertical' width={15} />
        </button>
    );
}
