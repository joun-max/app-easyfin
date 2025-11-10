'use client';
import React, { useEffect, useState } from 'react';
import { getSlotCatogories } from '@/services/api';
import { toast } from 'react-toastify';
import Loading from '@/views/components/atom/Loading';
import { Box, Input, Stack, CloseButton, Menu, Button, Flex, Text } from '@mantine/core';
import styles from '@/styles/pages/main.module.css';
import Slot from '@/views/components/atom/Slot';
import CatalaogSlotDragable from '@/views/components/dnd/CatalogSlotDragable';
import { Icon } from '@iconify/react';
import { Tab, Tabs, Typography } from '@mui/material';
import Linkify from 'linkify-react';
import { categories } from '@/data/catalog';

const options = {
  attributes: {
    target: '_blank',
    rel: 'noopener noreferrer'
  },
  className: 'text-blue-600 underline'
};

const Catalog = ({
  slotCategories,
  currentSlot,
  setCurrentSlot,
  loading,
  setLoading,
  overCategoryId,
  activeDragItem,
  bankDocuments
}) => {
  const [searchValue, setSearchValue] = React.useState('');

  const [opened, setOpened] = React.useState(false);
  const [value, setValue] = React.useState(0);
  const [bankAccordian, setBankAccordian] = useState({});
  const [searchedCatalog, setSearchCatelog] = useState(null);
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  useEffect(() => {
    if (bankDocuments && Object.keys(bankDocuments)) {
      Object.keys(bankDocuments).map((item) => {
        setBankAccordian((prev) => ({ ...prev, [item]: true }));
      });
    }
  }, []);

  const slotChangeHandler = (type) => {
    setCurrentSlot(slotCategories.find((slot) => slot?.type === type) || '');
  };

  function a11yProps(index) {
    return {
      id: `simple-tab-${index}`,
      'aria-controls': `simple-tabpanel-${index}`
    };
  }

  const categoryIcon = (type) => {
    switch (type) {
      case 'immobile':
        return <Icon icon="carbon:user" width={20} />;
      case 'antragsteller':
        return <Icon icon="carbon:home" width={20} />;
      case 'vorhaben':
        return <Icon icon="mdi:home-clock-outline" width={20} />;

      default:
        break;
    }
  };

  function filterPresets(search) {
    const lowerSearch = search.toLowerCase();

    return categories
      .map((category) => {
        const filteredPresets = category.presets.filter(
          (preset) =>
            preset.id.toLowerCase().includes(lowerSearch) ||
            preset.name.toLowerCase().includes(lowerSearch)
        );

        return filteredPresets.length > 0 ? { ...category, presets: filteredPresets } : null;
      })
      .filter(Boolean);
  }

  const handleSerach = (searchString) => {
    if (searchString.length >= 2) {
      let result = filterPresets(searchString);
      if (result && Array.isArray(result) && result.length > 0) {
        setSearchCatelog(result);
      }
    }
  };

  useEffect(() => {
    if (searchValue) {
      handleSerach(searchValue);
    }
  }, [searchValue]);

  if (loading) {
    return <Loading />;
  }

  return (
    <>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={value} onChange={handleChange} aria-label="basic tabs example">
          <Tab label="Katalog" {...a11yProps(0)} sx={{ textTransform: 'initial' }} />
          <Tab label="Benötigte Unterlagen" {...a11yProps(1)} sx={{ textTransform: 'initial' }} />
        </Tabs>
      </Box>
      <CustomTabPanel value={value} index={0}>
        <div>
          <Stack gap={'sm'} mx={'md'} mt={'md'}>
            <Box>
              <Input
                placeholder="Suchen"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                rightSectionPointerEvents="all"
                rightSection={
                  <CloseButton
                    aria-label="Clear input"
                    onClick={() => setSearchValue('')}
                    style={{ display: searchValue ? undefined : 'none' }}
                  />
                }
              />
            </Box>
            <Box style={{ position: 'relative' }}>
              <Menu
                width={'target'}
                offset={0}
                opened={opened}
                onChange={setOpened}
                disabled={searchValue}>
                <Menu.Target>
                  <Flex
                    direction={'row'}
                    gap={'md'}
                    align="center"
                    className={
                      searchValue ? styles.slot_drop_down_mwnu_disabled : styles.slot_drop_down_mwnu
                    }>
                    <Flex align={'center'}>{categoryIcon(currentSlot?.type)}</Flex>
                    <Box>
                      <Text c={'#fff'} fontSize={'15px'}>
                        {currentSlot?.name}
                      </Text>
                    </Box>
                    <Flex align={'center'} ml="auto">
                      {opened && !searchValue ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={14.4}
                          height={16}
                          viewBox="0 0 1024 1280"
                          style={{
                            transform: 'rotate(180deg)',
                            transition: '.2s ease-in-out'
                          }}>
                          <path
                            fill="currentColor"
                            d="M1011 480q0 13-10 23L535 969q-10 10-23 10t-23-10L23 503q-10-10-10-23t10-23l50-50q10-10 23-10t23 10l393 393l393-393q10-10 23-10t23 10l50 50q10 10 10 23"
                            strokeWidth={32}
                            stroke="currentColor"></path>
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={14.4}
                          height={16}
                          viewBox="0 0 1024 1280"
                          style={{ transition: '.2s ease-in-out' }}>
                          <path
                            fill="currentColor"
                            d="M1011 480q0 13-10 23L535 969q-10 10-23 10t-23-10L23 503q-10-10-10-23t10-23l50-50q10-10 23-10t23 10l393 393l393-393q10-10 23-10t23 10l50 50q10 10 10 23"
                            strokeWidth={32}
                            stroke="currentColor"></path>
                        </svg>
                      )}
                    </Flex>
                  </Flex>
                </Menu.Target>

                <Menu.Dropdown>
                  {!searchValue &&
                    slotCategories.map((slot) => {
                      return (
                        <Menu.Item
                          onClick={() => slotChangeHandler(slot?.type)}
                          leftSection={categoryIcon(slot?.type)}
                          rightSection={
                            slot?.type === currentSlot?.type ? (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width={18}
                                height={18}
                                viewBox="0 0 24 24">
                                <path
                                  fill="currentColor"
                                  d="M18.71 7.21a1 1 0 0 0-1.42 0l-7.45 7.46l-3.13-3.14A1 1 0 1 0 5.29 13l3.84 3.84a1 1 0 0 0 1.42 0l8.16-8.16a1 1 0 0 0 0-1.47"></path>
                              </svg>
                            ) : null
                          }
                          key={slot?.type}>
                          {slot?.name}
                        </Menu.Item>
                      );
                    })}
                </Menu.Dropdown>
              </Menu>
            </Box>
          </Stack>
        </div>
        {!searchValue && currentSlot && (
          <Box mx={'md'} my={'md'}>
            <Stack gap={'sm'}>
              {currentSlot?.presets.map((item) => {
                return (
                  <CatalaogSlotDragable
                    categoryId={currentSlot?.type}
                    data={item}
                    name={item?.name}
                    key={item?.id}
                    id={item?.id}
                    overCategoryId={overCategoryId}
                    activeDragItem={activeDragItem}
                  />
                );
              })}
            </Stack>
          </Box>
        )}
        {searchValue &&
          searchedCatalog &&
          Array.isArray(searchedCatalog) &&
          searchedCatalog.length > 0 && (
            <>
              {searchedCatalog.map((item) => {
                return (
                  <Box
                    style={{ marginTop: '1.5rem', padding: '0 12px' }}
                    key={`searchCat_${item?.name}`}>
                    <Text size="sm" fw={600} mb={4}>
                      {item?.name}
                    </Text>
                    <Stack gap={'sm'} mn={3}>
                      {item?.presets.map((preset) => {
                        return (
                          <CatalaogSlotDragable
                            categoryId={item?.type}
                            data={preset}
                            name={preset?.name}
                            key={preset?.id}
                            id={preset?.id}
                            overCategoryId={overCategoryId}
                            activeDragItem={activeDragItem}
                          />
                        );
                      })}
                    </Stack>
                  </Box>
                );
              })}
            </>
          )}
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        {/* <Typography as="h5" variant="h5" my={'1.5rem'} px={3}>
          Benötigte Unterlagen
        </Typography> */}
        <Box sx={{ height: '20px' }}>&nbsp;</Box>
        {bankDocuments &&
          Object.keys(bankDocuments) &&
          Object.keys(bankDocuments).length > 0 &&
          Object.keys(bankDocuments).map((ids, index) => {
            let staticLabel =
              bankDocuments[ids]?.type === 'firstApplicant' ||
              bankDocuments[ids]?.type === 'secondApplicant'
                ? 'Persönliche Unterlagen zu'
                : bankDocuments[ids]?.type === 'object'
                  ? 'Unterlagen zur Immobilie'
                  : 'Weitere Unterlagen';
            return (
              <>
                <div
                  style={{
                    backgroundColor: '#efefef',
                    padding: '10px',
                    marginBottom: '10px',
                    marginRight: '5px'
                  }}
                  key={ids}>
                  <Flex gap="md" justify="flex-start" align="flex-start" direction="row">
                    <Typography as="p" variant="body1" style={{ flex: 1 }}>
                      {staticLabel}{' '}
                      {bankDocuments[ids]?.label !== 'Vorhaben' ? bankDocuments[ids]?.label : ''}
                    </Typography>
                    <div style={{ flexShrink: 0 }}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={18}
                        height={18}
                        viewBox="0 0 20 20"
                        style={
                          bankAccordian[ids]
                            ? { transform: 'rotate(180deg)' }
                            : { transform: 'unset' }
                        }
                        onClick={() =>
                          setBankAccordian((prev) => ({ ...prev, [ids]: !bankAccordian[ids] }))
                        }>
                        <g fill="currentColor">
                          <path d="m16.64 8.268l-6 5c-1.024.854-2.304-.683-1.28-1.536l6-5c1.024-.854 2.305.683 1.28 1.536"></path>
                          <path d="m4.64 6.732l6 5c1.024.853-.256 2.39-1.28 1.536l-6-5c-1.024-.853.256-2.39 1.28-1.536"></path>
                        </g>
                      </svg>
                    </div>
                  </Flex>
                </div>

                <ul style={bankAccordian[ids] ? { display: 'block' } : { display: 'none' }}>
                  {bankDocuments[ids]?.data &&
                    Array.isArray(bankDocuments[ids]?.data) &&
                    bankDocuments[ids]?.data.map((list, index) => {
                      return (
                        <li key={list?.code}>
                          <Linkify options={options}>{list?.text}</Linkify>
                          {/* <Text size="sm"></Text> */}
                        </li>
                      );
                    })}
                </ul>
              </>
            );
          })}
      </CustomTabPanel>
    </>
  );
};

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default Catalog;
