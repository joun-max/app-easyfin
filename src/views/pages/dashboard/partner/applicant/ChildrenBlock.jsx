import { Box, Button, Stack, Typography } from '@mui/material';
import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import ChildrenForm from '../../../../components/forms/ChildrenForm';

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
  setIsChild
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
          <span style={{ fontWeight: 600 }}>Children:</span>{' '}
          <Typography as="span">Are there children in household?</Typography>
        </Typography>
      </Box>
      <Box className="bg_main" sx={{ cursor: 'pointer' }}>
        <Stack
          direction="row"
          gap={2}
          onClick={addChild}
          justifyContent="space-between"
          alignItems="center"
          mb={5}>
          <Box
            sx={{ display: 'flex', flexDirection: 'row', gap: 2, alignItems: 'center' }}
            onClick={() => addIsChild(true)}>
            <Box>
              <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
            </Box>
            <Box>
              <Typography as="p" color="primary.main">
                Capture children
              </Typography>
            </Box>
          </Box>
          <Box marginLeft="auto">
            {isChild && (
              <Button
                variant="outlined"
                onClick={() => setIsChild()}
                size="small"
                sx={{ textTransform: 'initial' }}>
                No children
              </Button>
            )}
          </Box>
        </Stack>

        {child.length !== 0 && isChild && (
          <>
            {Object.keys(child).map((item, index) => {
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
