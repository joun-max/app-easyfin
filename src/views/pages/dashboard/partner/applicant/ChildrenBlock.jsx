import { Box, Button, Stack, Typography } from '@mui/material';
import React from 'react';
import { Icon } from '@iconify/react';
import ChildrenForm from '../../../../components/forms/ChildrenForm';
import Translations from '@/layouts/components/Translations';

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

  return (
    <>
      <Box mt={2}>
        <Typography as="h4" fontSize={'15px'}>
          <span style={{ fontWeight: 600 }}>
            {' '}
            <Translations text="HOUSEHOLD.CHILDREN" />:
          </span>{' '}
          <Typography as="span">
            <Translations text="HOUSEHOLD.ARE_THERE_CHILD" />
          </Typography>
        </Typography>
      </Box>
      <Box className="bg_main" sx={{ cursor: 'pointer', background: '#fff' }}>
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
              addIsChild(true);
              addChild();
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
    
        {isChild && (
          <>
            {Object.keys(child).map((item, index) => {
              if (child[item]?.['isRemoved']) return false;
              return (
                <ChildrenForm
                  key={index}
                  item={child[item]}
                  setChildValue={setChildValue}
                  i={item}
                  removeChild={removeChild}
                  submitForms={submitForms}
                  setSubmitForms={setSubmitForms}
                  collectData={collectData}
                />
              );
            })}
          </>
        )}
      </Box>
    </>
  );
}

export default ChildrenBlock;
