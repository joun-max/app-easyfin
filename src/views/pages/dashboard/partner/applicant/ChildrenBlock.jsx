import { Box, Button, Drawer, Grid, IconButton, Stack, Typography } from '@mui/material';
import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import ChildrenForm from '../../../../components/forms/ChildrenForm';
import Translations from '@/layouts/components/Translations';
import ChildSideBar from '@/views/components/ChildSideBar';
import { useAuth } from '@/hooks/useAuth';
import configs from '@/configs/config';
import moment from 'moment';
import AccordianComp from '@/views/components/AccordianComp';

function ChildrenBlock({
  child,
  addChildren,
  setChildValue,
  removeChild,
  submitForms,
  setSubmitForms,
  collectData,
  isChild,
  addIsChild,
  noChildren
}) {
  const [sideBar, setSideBar] = useState(false);
  const { applicantData } = useAuth();
  const [expanded, setExpanded] = React.useState('childPanel1');
  const [editChild, setEditChild] = useState(null);
  const handleSideBarClose = () => {
    setEditChild(null);
    setSideBar(false);
  };

  const handleSideBarOpen = () => {
    setSideBar(true);
  };

  const addChild = () => {
    const childDataObj = {
      name: '',
      dateOfBirth: '',
      childBenefit: false,
      ismaintenance: false,
      maintenance: '',
      referenceId: false,
      error: {}
    };
    addChildren(childDataObj, Object.keys(child).length);
  };

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  const handleEditChild = (i) => {
    setEditChild(i);
    handleSideBarOpen();
  };

  const handleDeleteChild = (i) => {};

  return (
    <>
    
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="personen-kontaktdaten"
        header={
          <Typography as="h4" fontSize={'15px'} color={'#fff'}>
            <span style={{ fontWeight: 600 }}>
              {' '}
              <Translations text="HOUSEHOLD.CHILDREN" />:
            </span>{' '}
            <Typography as="span" color={'#fff'}>
              <Translations text="HOUSEHOLD.ARE_THERE_CHILD" />
            </Typography>
          </Typography>
        }>
        <Box sx={{ cursor: 'pointer' }}>
          <Stack
            direction="row"
            gap={2}
            justifyContent="space-between"
            alignItems="center"
            sx={isChild ? { mb: 5 } : {}}>
            {!isChild && (
              <Box>
                <Typography as="p">Keine Kinder vorhanden</Typography>
              </Box>
            )}

            <Box
              sx={{ display: 'flex', flexDirection: 'row', gap: 2, alignItems: 'center' }}
              onClick={() => {
                handleSideBarOpen();
              }}>
              <Box>
                <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
              </Box>
              <Box>
                <Typography as="p" color="primary.main">
                  <Translations text="HOUSEHOLD.CAPTURE_CHILDREN" />
                </Typography>
              </Box>
            </Box>
            <Box marginLeft="auto">
              {isChild && (
                <Button
                  variant="outlined"
                  onClick={noChildren}
                  size="small"
                  sx={{ textTransform: 'initial' }}>
                  <Translations text="HOUSEHOLD.NO_CHILDREN" />
                </Button>
              )}
            </Box>
          </Stack>

          {applicantData?.households?.['0']?.childCapture?.children &&
            applicantData?.households?.['0']?.childCapture?.children.length > 0 && (
              <>
                {applicantData?.households?.['0']?.childCapture?.children.map((item, index) => {
                  return (
                    <Grid
                      key={`child-${index}-${item.name}`}
                      container
                      spacing={2}
                      sx={{ background: '#fff', border: '1px solid #ddd' }}>
                      <Grid item xs={10}>
                        <Stack
                          direction="row"
                          alignItems={'center'}
                          justifyContent={'space-between'}
                          flexWrap={'wrap'}
                          p={2}
                          mb={2}>
                          <Box mb={3} mt={3}>
                            <Typography as="label" variant="label1" mb={1}>
                              <Translations text="HOUSEHOLD.NAME" />
                            </Typography>
                            <Typography as="label" variant="label2" mb={1}>
                              {item?.name}
                            </Typography>
                          </Box>
                          <Box mb={3} mt={3}>
                            <Typography as="label" variant="label1" mb={1}>
                              <Translations text="HOUSEHOLD.DOB" />
                            </Typography>
                            <Typography as="label" variant="label2" mb={1}>
                              {moment(item?.dateOfBirth).format('DD-MM-YYYY')}
                            </Typography>
                          </Box>
                          <Box mb={3} mt={3}>
                            <Typography as="label" variant="label1" mb={1}>
                              <Translations text="HOUSEHOLD.CILD_BENIFIT" />
                            </Typography>
                            <Typography as="label" variant="label2" mb={1}>
                              {item?.childBenefit ? (
                                <Translations text="COMMON.YES" />
                              ) : (
                                <Translations text="COMMON.NO" />
                              )}
                            </Typography>
                          </Box>

                          <Box mb={3} mt={3}>
                            <Typography as="label" variant="label1" mb={1}>
                              <Translations text="HOUSEHOLD.MAINTENAINCE_INCOME" />
                            </Typography>
                            <Typography as="label" variant="label2" mb={1}>
                              {item?.maintenance || item.ismaintenance ? (
                                <Translations text="COMMON.YES" />
                              ) : (
                                <Translations text="COMMON.NO" />
                              )}
                            </Typography>
                          </Box>
                          {(item?.maintenance || item.ismaintenance) && (
                            <Box mb={3} mt={3}>
                              <Typography as="label" variant="label1" mb={1}>
                                <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                              </Typography>
                              <Typography as="label" variant="label2" mb={1}>
                                {item?.maintenance} €
                              </Typography>
                            </Box>
                          )}
                          <Box mb={3} mt={3}>
                            <Typography as="label" variant="label1" mb={1}>
                              <Translations text="HOUSEHOLD.CHILD_ALLOWNACE" />
                            </Typography>
                            <Typography as="label" variant="label2" mb={1}>
                              {!item?.referenceId ? (
                                <Translations text="COMMON.NO_S" />
                              ) : applicantData.households?.['0'].applicants?.firstApplicant
                                  ?.referenceId === item?.referenceId ? (
                                <Translations text="APPLICANT1" />
                              ) : (
                                <Translations text="APPLICANT2" />
                              )}
                            </Typography>
                          </Box>
                        </Stack>
                      </Grid>
                      <Grid item xs={2}>
                        <Stack direction={'row'}>
                          <IconButton onClick={() => handleEditChild(index)}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="1em"
                              height="1em"
                              viewBox="0 0 32 32">
                              <path
                                fill="currentColor"
                                d="M2 26h28v2H2zM25.4 9c.8-.8.8-2 0-2.8l-3.6-3.6c-.8-.8-2-.8-2.8 0l-15 15V24h6.4zm-5-5L24 7.6l-3 3L17.4 7zM6 22v-3.6l10-10l3.6 3.6l-10 10z"></path>
                            </svg>
                          </IconButton>
                          <IconButton onClick={() => handleDeleteChild(index)}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="1em"
                              height="1em"
                              viewBox="0 0 32 32">
                              <path fill="#ff0000" d="M12 12h2v12h-2zm6 0h2v12h-2z"></path>
                              <path
                                fill="#ff0000"
                                d="M4 6v2h2v20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8h2V6zm4 22V8h16v20zm4-26h8v2h-8z"></path>
                            </svg>
                          </IconButton>
                        </Stack>
                      </Grid>
                    </Grid>
                  );
                })}
              </>
            )}
        </Box>
      </AccordianComp>
      {/* <Box mt={2}>
        <Typography as="h4" fontSize={'15px'}>
          <span style={{ fontWeight: 600 }}>
            {' '}
            <Translations text="HOUSEHOLD.CHILDREN" />:
          </span>{' '}
          <Typography as="span">
            <Translations text="HOUSEHOLD.ARE_THERE_CHILD" />
          </Typography>
        </Typography>
      </Box> */}

      <Drawer
        anchor="right"
        open={sideBar}
        onClose={handleSideBarClose}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: '90%', sm: 400 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <ChildSideBar
          child={applicantData?.households?.['0']?.childCapture?.children}
          close={handleSideBarClose}
          editChildIndex={editChild}
        />
      </Drawer>
    </>
  );
}

export default ChildrenBlock;
