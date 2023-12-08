import { Box, Stack, Typography, Drawer, IconButton, Grid, Button, Modal } from '@mui/material';
import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import PropertyForm from '@/views/components/forms/PropertyForm';
import { useAuth } from '@/hooks/useAuth';
import AdditionalPropertyDetails from './AdditionalPropertyDetails';
const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '80%',
  height: '90vh',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4
};

function PropertyBlock() {
  const [sideBar, setSideBar] = useState(false);
  const [openPropertyModal, setOpenPropertyModal] = useState(false);
  const [mode, setMode] = useState('add');
  const [editIndex, setEditIndex] = useState(undefined);

  const handleSideBar = (mod, index = undefined) => {
    setMode(mod);
    setSideBar(true);
    if (index) {
      setEditIndex(index);
    }
  };

  const openModal = () => {
    setOpenPropertyModal(true);
  };
  const closeModal = () => {
    setOpenPropertyModal(false);
  };

  const { applicantData, setApplicantData } = useAuth();
  const removeProperty = () => {
    let refApplicant = applicantData;
    delete refApplicant.finance.otherProperty;

    setApplicantData(() => ({ ...refApplicant }));
  };
  return (
    <>
      <Box mt={2}>
        <Typography as="h4" fontSize={'15px'}>
          <span style={{ fontWeight: 600 }}>Other property:</span>{' '}
          <Typography as="span">Are there other property available?</Typography>
        </Typography>
      </Box>
      <Box className="bg_main" sx={{ cursor: 'pointer' }} mb={3}>
        <Stack direction="row" gap={2} onClick={() => handleSideBar('add')}>
          <Box>
            <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
          </Box>
          <Box>
            <Typography as="p" color="primary.main">
              Record Property
            </Typography>
          </Box>
          <Box marginLeft="auto"></Box>
        </Stack>
      </Box>
      {applicantData.finance?.otherProperty && (
        <>
          {applicantData.finance?.otherProperty.map((item, index) => {
            return (
              <Stack direction="row" className="bg_main" key={index} mb={3}>
                <Box flex={1}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={2}>
                      <label className="f15w600 label_block">Street</label>
                      <label className="f15w400 label_block">{item?.street}</label>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <label className="f15w600 label_block">No.</label>
                      <label className="f15w400 label_block">{item?.no}</label>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <label className="f15w600 label_block">Zip code</label>
                      <label className="f15w400 label_block">{item?.zipCode}</label>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <label className="f15w600 label_block">Market value</label>
                      <label className="f15w400 label_block">{item?.marketValue}</label>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <label className="f15w600 label_block">Total living space</label>
                      <label className="f15w400 label_block">{item?.livingSpace}</label>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <label className="f15w600 label_block">How is the property used</label>
                      <label className="f15w400 label_block">{item?.propertyUses}</label>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Button variant="text" size="small" onClick={openModal}>
                        <Icon icon="carbon:document" width={16} />
                        &nbsp;&nbsp;Collect additional data
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
                <Box>
                  <IconButton onClick={() => handleSideBar('edit', index)}>
                    <Icon icon="carbon:edit" />
                  </IconButton>
                  <IconButton onClick={() => removeProperty()}>
                    <Icon icon="carbon:trash-can" />
                  </IconButton>
                </Box>
              </Stack>
            );
          })}
        </>
      )}

      <Drawer
        open={sideBar}
        anchor="right"
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: 380 },
            padding: '1rem 1rem 2rem 1rem'
          }
        }}>
        <Stack direction={'row'} justifyContent="space-between" mb={5} alignItems="center">
          <Box>
            <Typography as="h6" variant="h6" fontWeight={600}>
              Other property
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={() => setSideBar(false)} size="small">
              <Icon icon="carbon:close" width="24" />
            </IconButton>
          </Box>
        </Stack>
        <PropertyForm closeSideBar={setSideBar} mode={mode} editIndex={editIndex} />
      </Drawer>
      <Modal
        open={openPropertyModal}
        onClose={closeModal}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <Box sx={style}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography as="p" variant="body2">
              Additional property details
            </Typography>
            <IconButton onClick={closeModal}>
              <Icon icon="carbon:close" />
            </IconButton>
          </Stack>
          <AdditionalPropertyDetails />
        </Box>
      </Modal>
    </>
  );
}

export default PropertyBlock;
