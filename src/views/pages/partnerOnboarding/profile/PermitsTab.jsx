import Translations from '@/layouts/components/Translations';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import DialogAlert from '@/views/components/DialogAlert';
import { Box, Typography, Stack, Button } from '@mui/material';
import React, { useState, useEffect } from 'react';
import { PermitRow } from '../../profile/Qualification';
import { deletePartnerPermit } from '@/services/api/private/profile';
import { ERLAUBNIS_KATALOG } from '@/utils/erlaubnisKatalog';
import PermitForm from '../../profile/PermitForm';
import AccordianComp from '@/views/components/AccordianComp';
import AddIcon from '@mui/icons-material/Add';
import SecurityIcon from '@mui/icons-material/Security';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
function PermitsTab({ profileData, profileId, roleId, getProfileData }) {
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(false);
  const [openAddPermits, setOpenAddPermits] = useState(false);
  const [permits, setPermits] = useState(profileData?.permits || []);
  const [editPermit, setEditPermit] = useState(null);
  const [deleteConfermation, setDeleteConfermation] = useState(false);
  const handleOpenDeleteConfirmation = (v) => {
    setDeleteConfermation(v);
  };
  const hanldeEditPrmit = (permit) => {
    setEditPermit(permit);
    setOpenAddPermits(true);
  };
  const openDeleteConfirmation = (permit) => {
    setEditPermit(permit);
    handleOpenDeleteConfirmation(true);
  };
  const handlePermitDelete = async (permit) => {
    try {
      //   const profileId = profileData?._id || user?._id;

      const response = await deletePartnerPermit(roleId, permit._id);

      if (response?.code === 200 || response?.code === 204 || response?.success === true) {
        setPermits((prevPermits = []) =>
          prevPermits.filter(Boolean).filter((p) => String(p._id) !== String(permit?._id))
        );
        handleOpenDeleteConfirmation(false);
        setEditPermit(null);
        getProfileData((prev) => !prev);
        return;
      }

      console.error('Failed to delete permit:', response?.message || response);
    } catch (error) {
      console.error('Error deleting permit:', error);
    }
  };

  const getPermitLabel = (permit) => {
    const category = ERLAUBNIS_KATALOG[permit?.permitKey];

    if (!category) {
      return {
        short: permit?.permitKey || '',
        label: ''
      };
    }

    return {
      short: category.kurz === 'FA' ? '' : category.kurz || permit?.permitKey || '',
      label: category.label || ''
    };
  };
  return (
    <>
      <Box mb={4}>
        <Box
          sx={{
            width: '100%',
            backgroundColor: '#fff',
            borderBottom: '1px solid #eee',
            px: 1,
            py: 3
          }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2
            }}>
            {/* Text */}
            <Box sx={{ flex: 1 }}>
              <Typography
                sx={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#222',
                  lineHeight: 1.05
                }}>
                <Translations text="PARTNER.PERMISSIONS_AND_LICENSES" />
              </Typography>

              <Typography
                sx={{
                  fontSize: 15,
                  color: '#555',
                  lineHeight: 1.05,
                  mt: 0.2
                }}>
                <Translations text="PARTNER.PERMISSIONS_DESCRIPTION" />
              </Typography>
            </Box>

            {/* Add button */}
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenAddPermits(true)}>
              <Translations text="PARTNER.ADD_PERMISSION" />
            </Button>
          </Box>
        </Box>
      </Box>
      <Box>
        {permits?.length > 0 && (
          <Box mb={4}>
            {permits.map((permit) => {
              const category = getPermitLabel(permit);

              return (
                <PermitRow
                  key={permit?._id}
                  permit={{
                    ...permit,
                    ...category,
                    continuingEducation: permit?.continuingEducationScope,

                    professionalQualification: permit?.professionalQualificationRequired
                      ? 'Sachkunde'
                      : '',

                    insurance: permit?.professionalIndemnityInsuranceRequired
                      ? `${Number(permit?.professionalIndemnityMinPerClaim || 0).toLocaleString(
                          'de-DE'
                        )} € / ${Number(
                          permit?.professionalIndemnityMinPerYear || 0
                        ).toLocaleString('de-DE')} €`
                      : 'nicht gesetzlich vorgeschrieben'
                  }}
                  onEdit={hanldeEditPrmit}
                  onDelete={openDeleteConfirmation}
                />
              );
            })}
          </Box>
        )}
      </Box>
      <DialogAlert
        title={<Translations text="OFFERS.DELETE_TITLE" />}
        subtitle={<Translations text="OFFERS.DELETE_SUBTITLE" />}
        open={deleteConfermation}
        close={() => handleOpenDeleteConfirmation(false)}
        primaryBtnText={<Translations text="OFFERS.CONTINUE" />}
        action={() => handlePermitDelete(editPermit)}
      />
      <MuiDrawer open={openAddPermits} onClose={() => setOpenAddPermits(false)}>
        <PermitForm
          profileData={profileData}
          onClose={() => setOpenAddPermits(false)}
          user={{ ...profileData, roleId }}
          reload={setReload}
          setPermits={setPermits}
          editPermit={editPermit}
          getProfileData={getProfileData}
        />
      </MuiDrawer>
    </>
  );
}

export default PermitsTab;
