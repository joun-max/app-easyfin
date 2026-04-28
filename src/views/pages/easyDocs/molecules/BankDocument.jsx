import { Checkbox, Collapse, Stack, Typography, Box } from '@mui/material';
import React, { useState } from 'react';

function BankDocument() {
  const [categoryClicked, setCategoryClicked] = useState(null);
  const [activeCategory, setActiveCategory] = useState({
    firstApplicant: false
  });

  const handleSelectCategory = (type) => {
    setActiveCategory((prev) => ({ ...prev, [type]: !prev[type] }));
  };
  return (
    <Box>
      <Box
        className="bank_category"
        onClick={() => {
          handleSelectCategory('firstApplicant');
        }}>
        <Stack direction={'row'} alignItems={'center'} gap={1}>
          <Box>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={10}
              height={10}
              viewBox="0 0 24 24"
              style={activeCategory['firstApplicant'] ? { transform: 'rotate(90deg)' } : {}}>
              <path
                fill="rgb(189, 189, 189)"
                d="M4.8 21.57L7.222 24L19.2 12L7.222 0L4.8 2.43L14.347 12z"></path>
            </svg>
          </Box>
          <Box>
            <Typography as="p" className="bank_cat_group">
              Persönliche Unterlagen zu Omid Mirani
            </Typography>
          </Box>
          <Box ml="auto">
            <Typography as="p" className="category_text_count">
              0/5
            </Typography>
          </Box>
        </Stack>
      </Box>
      <Collapse in={activeCategory['firstApplicant']}>
        <Stack direction={'column'} gap={2}>
          <Box className="bank_cat_doc">
            <Box>
              <Checkbox size="small" sx={{ padding: '0px' }} />
            </Box>
            <Box>
              <Typography
                as="p"
                className="bank_cat_title"
                sx={{ hyphens: 'auto', wordBreak: 'break-all' }}>
                letzte Einkommensteuererklärung (wenn Gesamtengagement 750T€ oder ESt-B 24 Monate)
              </Typography>
            </Box>
          </Box>
        </Stack>
      </Collapse>
    </Box>
  );
}

export default BankDocument;
