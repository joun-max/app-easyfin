import React, { useState } from 'react';
import {
    Stack,
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    Drawer,
    IconButton,
    Switch,
    FormControlLabel,
    Styled,
    FormGroup,
    Modal,
} from '@mui/material';
import { Icon } from '@iconify/react';
import WorkFlowForm from '@/views/components/forms/WorkFlowForm';
const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    boxShadow: 24,
    p: 4,
};

function Workflow() {
    const [sideBar, setSideBar] = useState(false);
    const [Workflows, setWorkflows] = useState([]);
    const [selectedWorkFlow, setSelectedWorkFlow] = useState(null);
    const [selectedIndex, setSelectedIndex] = useState(null);
    const [viewWorkflow, setViewWorkflow] = useState(false);

    const openModal = (item, index) => {
        setSelectedWorkFlow(item);
        setSelectedIndex(index);
        setViewWorkflow(true);
    };
    const closeModal = () => {
        setSelectedIndex(null);
        setSelectedWorkFlow(null);
        setViewWorkflow(false);
    };

    const addWorkflow = (workflow) => {
        setWorkflows([...Workflows, workflow]);
    };

    const closeSideBar = () => {
        setSelectedIndex(null);
        setSelectedWorkFlow(null);
        setSideBar(false);
    };

    const editflow = (workflow, index) => {
        let flows = Workflows;
        flows.splice(index, 1, workflow);
        setWorkflows(flows);
        setSelectedWorkFlow(null);
        setSelectedIndex(null);
    };

    const WorkFlowEdit = (item, index) => {
        setSelectedWorkFlow(item);
        setSelectedIndex(index);
        setSideBar(true);
    };

    const deleteWorkFlow = (index) => {
        let rmW = Workflows.filter((item, i) => i !== index);
        setWorkflows(rmW);
    };

    const updateStatus = (e, index) => {
        let flows = Workflows.map((flow, i) => {
            if (i === index) {
                return { ...flow, status: e.target.checked };
            }
            return flow;
        });
        setWorkflows(flows);
    };

    return (
        <>
            {console.log('active', Workflows)}
            <Stack
                direction='row'
                justifyContent='space-between'
                alignItems='center'
            >
                <Box>
                    <Typography as='h2' variant='h4'>
                        Status workflows
                    </Typography>
                </Box>
                <Box>
                    <Button
                        variant='contained'
                        size='small'
                        sx={{ textTransform: 'initial' }}
                        onClick={() => setSideBar(true)}
                    >
                        <Icon
                            icon='carbon:add-large'
                            style={{ marginRight: '8px' }}
                        />
                        New workflow
                    </Button>
                </Box>
            </Stack>

            {Workflows.length === 0 && (
                <Card
                    sx={{
                        minHeight: '15rem',
                        marginTop: '2rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                >
                    <CardContent sx={{}}>
                        <Button
                            variant='outlined'
                            size='large'
                            onClick={() => setSideBar(true)}
                        >
                            <Icon
                                icon='carbon:add-large'
                                style={{ marginRight: '8px' }}
                            />
                            create new workflow
                        </Button>
                    </CardContent>
                </Card>
            )}
            {Workflows.length > 0 && (
                <Card sx={{ minHeight: '15rem', marginTop: '2rem' }}>
                    <CardContent>
                        <Stack
                            direction='row'
                            alignItems='center'
                            mb={2}
                            py={2}
                            px={5}
                            gap={2}
                        >
                            <Box flexBasis='44%'>
                                <Typography as='p'>Workflow Name</Typography>
                            </Box>
                            <Box flexBasis='43%'>
                                <Typography as='p'>Status</Typography>
                            </Box>
                            <Box
                                flexBasis='13%'
                                marginLeft='auto'
                                textAlign='center'
                            >
                                <Typography as='p'>Action</Typography>
                            </Box>
                        </Stack>
                        {Workflows.map((item, index) => {
                            return (
                                <Stack
                                    direction='row'
                                    key={index}
                                    mb={3}
                                    gap={3}
                                    boxShadow={5}
                                    py={2}
                                    px={5}
                                    alignItems='center'
                                >
                                    <Box flexBasis='44%'>
                                        <Typography as='h6' fontWeight={600}>
                                            {item.workflowName}
                                        </Typography>
                                    </Box>
                                    <Box flexBasis='43%'>
                                        <FormGroup>
                                            {console.log(item.status)}
                                            <FormControlLabel
                                                control={
                                                    <Switch
                                                        color='success'
                                                        sx={{ m: 1 }}
                                                        checked={item.status}
                                                        onChange={(e) =>
                                                            updateStatus(
                                                                e,
                                                                index
                                                            )
                                                        }
                                                    />
                                                }
                                                label='Active'
                                            />
                                        </FormGroup>
                                    </Box>
                                    <Box marginLeft='auto'>
                                        <IconButton
                                            onClick={() =>
                                                openModal(item, index)
                                            }
                                        >
                                            <Icon
                                                icon='tabler:eye'
                                                width={20}
                                            />
                                        </IconButton>{' '}
                                    </Box>
                                    <Box>
                                        <IconButton
                                            onClick={() =>
                                                WorkFlowEdit(item, index)
                                            }
                                        >
                                            <Icon
                                                icon='tabler:edit'
                                                width={20}
                                            />
                                        </IconButton>
                                    </Box>
                                    <Box>
                                        <IconButton
                                            onClick={() =>
                                                deleteWorkFlow(index)
                                            }
                                        >
                                            <Icon
                                                icon='tabler:trash'
                                                width={20}
                                            />
                                        </IconButton>
                                    </Box>
                                </Stack>
                            );
                        })}
                    </CardContent>
                </Card>
            )}

            <Drawer
                open={sideBar}
                anchor='right'
                sx={{
                    '& .MuiDrawer-paper': {
                        width: { xs: '100%', sm: 280 },
                        padding: '1rem 1rem 2rem 1rem',
                    },
                }}
            >
                <Stack
                    direction='row'
                    justifyContent='space-between'
                    alignItems='center'
                >
                    <Typography as='p' variant='body2'>
                        New Workflow
                    </Typography>
                    <IconButton onClick={closeSideBar}>
                        <Icon icon='carbon:close' />
                    </IconButton>
                </Stack>

                <WorkFlowForm
                    addWorkflow={addWorkflow}
                    close={setSideBar}
                    activeFlow={selectedWorkFlow}
                    activeIndex={selectedIndex}
                    editMethod={editflow}
                />
            </Drawer>
            <Modal
                open={viewWorkflow}
                onClose={closeModal}
                aria-labelledby='modal-modal-title'
                aria-describedby='modal-modal-description'
            >
             
                <Box sx={style}>
                <Stack direction="row" justifyContent="center" alignItems="center">
                    <Box>  <Typography
                        id='modal-modal-title'
                        variant='h6'
                        component='h2'
                    >
                        {selectedWorkFlow?.workflowName}
                    </Typography></Box>
                    <Box marginLeft="auto">
                        <IconButton onClick={closeModal}><Icon icon="carbon:close" /></IconButton>
                    </Box>
                </Stack>
                   
                    <Typography id='modal-modal-description' sx={{ mt: 3 }}>
                        Status
                    </Typography>
                    <Stack direction='column' gap={3} mt={4}>
                        {selectedWorkFlow?.workflowItems.map((item,index)=>{
                            return(
                                <Box key={index} sx={{border:"1px solid #ccc",borderRadius:1}} p={2}>
                                    {item?.name}
                                </Box>
                            )
                        })}
                    </Stack>
                </Box>
            </Modal>
        </>
    );
}

export default Workflow;
