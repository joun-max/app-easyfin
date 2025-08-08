'use client';
import React from 'react';
import { getSlotCatogories } from '@/services/api';
import { toast } from 'react-toastify';
import Loading from '@/views/components/atom/Loading';
import { Box, Input, Stack, CloseButton, Menu, Button, Flex, Text } from '@mantine/core';
import styles from '@/styles/pages/main.module.css';
import Slot from '@/views/components/atom/Slot';
import CatalaogSlotDragable from '@/views/components/dnd/CatalogSlotDragable';
import { Icon } from '@iconify/react';

const Catalog = ({
  slotCategories,
  currentSlot,
  setCurrentSlot,
  loading,
  setLoading,
  overCategoryId,
  activeDragItem
}) => {
  const [searchValue, setSearchValue] = React.useState('');

  const [opened, setOpened] = React.useState(false);

  const slotChangeHandler = (type) => {
    setCurrentSlot(slotCategories.find((slot) => slot?.type === type) || '');
  };

  const categoryIcon = (type) => {
    switch (type) {
      case 'immobile':
        return <Icon icon="carbon:user" />;
      case 'antragsteller':
        return <Icon icon="carbon:home" />;
      case 'vorhaben':
        return <Icon icon="mdi:home-clock-outline" />;

      default:
        break;
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <>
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
            <Menu width={'target'} offset={0} opened={opened} onChange={setOpened}>
              <Menu.Target>
                <Flex
                  direction={'row'}
                  gap={'md'}
                  align="center"
                  className={styles.slot_drop_down_mwnu}>
                  <Flex align={'center'}>{categoryIcon(currentSlot?.type)}</Flex>
                  <Box>
                    <Text c={'#fff'}>{currentSlot?.name}</Text>
                  </Box>
                  <Flex align={'center'} ml="auto">
                    {opened ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={14.4}
                        height={18}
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
                        height={18}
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
                {slotCategories.map((slot) => {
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
      <div></div>
    </>
  );
};

export default Catalog;
