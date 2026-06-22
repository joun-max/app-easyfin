import { Box, Collapse, Stack, Typography } from '@mui/material';
import React, { useState } from 'react';
import KatalogSortableSlot from './KatalogSortableSlot';

function Katalogs({ categories }) {
  const [categoryClicked, setCategoryClicked] = useState(null);
  const [activeCategory, setActiveCategory] = useState({
    immobile: false,
    antragsteller: false,
    vorhaben: false
  });

  const handleSelectCategory = (type) => {
    setCategoryClicked(type);
    setActiveCategory((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const categoryIcon = (type) => {
    switch (type) {
      case 'immobile':
        return (
          <svg
            width={12}
            height={12}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#1565C0"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round">
            <rect x={2} y={7} width={20} height={14} rx={1} />
            <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
          </svg>
        );
      case 'antragsteller':
        return (
          <svg
            width={12}
            height={12}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#006B6E"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
            <circle cx={12} cy={7} r={4} />
          </svg>
        );
      case 'vorhaben':
        return (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2E7D32"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <circle cx="12" cy="12" r="6"></circle>
            <circle cx="12" cy="12" r="2"></circle>
          </svg>
        );

      default:
        break;
    }
  };
  return (
    <>
      {categories.map((category, index) => {
        return (
          <Box key={category?.type} sx={{ width: '100%', overflowX: 'hidden' }}>
            <Stack
              direction={'row'}
              alignItems={'center'}
              gap={2}
              p={3}
              className={`category_main ${category?.type === categoryClicked ? `${category?.type}` : ''}`}
              onClick={() => {
                handleSelectCategory(category?.type);
              }}>
              <Box>
                <Box className="catelog_icon">{categoryIcon(category?.type)}</Box>
              </Box>
              <Box>
                <Typography as="p" className="category_text">
                  {category?.name}
                </Typography>
              </Box>
              <Box ml="auto">
                <Typography as="p" className="category_text_count">
                  {category.presets.length}
                </Typography>
              </Box>
              <Box>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={10}
                  height={10}
                  viewBox="0 0 24 24"
                  style={activeCategory[category?.type] ? { transform: 'rotate(90deg)' } : {}}>
                  <path
                    fill="rgb(189, 189, 189)"
                    d="M4.8 21.57L7.222 24L19.2 12L7.222 0L4.8 2.43L14.347 12z"></path>
                </svg>
              </Box>
            </Stack>

            <Collapse in={activeCategory[category?.type]}>
              {category?.presets.map((preset, index) => {
                return (
                  <KatalogSortableSlot
                    preset={preset}
                    groupType={category?.type}//categoryId
                    key={`katelog_${index}`}
                    ikey={`katelog_${index}`}
                  />
                );
              })}
            </Collapse>
          </Box>
        );
      })}
    </>
  );
}

export default Katalogs;
