import { Box, Stack, Typography } from '@mui/material';
import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import ChildrenForm from '../../../../components/forms/ChildrenForm';

function ChildrenBlock({ child, addChildren, setChildValue, removeChild }) {
  const addChild = () => {
    const childDataObj = {
      surname: '',
      dob: '',
      childBenifit: '',
      maintenainceIncome: '',
      maintenainceamount: '',
      childAllowanceRiester: ''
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
        <Stack direction="row" gap={2} onClick={addChild}>
          <Box>
            <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
          </Box>
          <Box>
            <Typography as="p" color="primary.main">
              Capture children
            </Typography>
          </Box>
          <Box marginLeft="auto"></Box>
        </Stack>

        {child.length !== 0 && (
          <>
            {console.log(child)}
            {Object.keys(child).map((item, index) => {
              return (
                <ChildrenForm
                  key={index}
                  item={child[item]}
                  setChildValue={setChildValue}
                  i={item}
                  removeChild={removeChild}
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
