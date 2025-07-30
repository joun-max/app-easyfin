'use client';
import React from 'react';
import { getSlotCatogories } from '@/services/api';
import { toast } from 'react-toastify';
import Loading from '@/views/components/atom/Loading';
import { Box, Input, Stack, CloseButton, Menu, Button, Flex, Text } from '@mantine/core';

import styles from '@/styles/pages/main.module.css';
import Slot from '@/views/components/atom/Slot';
import CatalaogSlotDragable from '@/views/components/dnd/CatalogSlotDragable';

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

  const slotChangeHandler = (id) => {
    setCurrentSlot(slotCategories.find((slot) => slot?.id === id) || '');
  };

  const categoryIcon = (name) => {
    switch (name) {
      case 'Allgemein':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 32 32">
            <path
              fill="currentColor"
              d="M13.902 10.946a4.25 4.25 0 1 0 0-7.392a5.7 5.7 0 0 1 1.001 1.732a2.25 2.25 0 1 1 0 3.928a5.7 5.7 0 0 1-1 1.732m.522 17.861a6.5 6.5 0 0 0 8.078-6.307v-7a2.5 2.5 0 0 0-2.5-2.5h-3.377a4 4 0 0 1 .846 2H20a.5.5 0 0 1 .5.5v7a4.5 4.5 0 0 1-4.383 4.499a8 8 0 0 1-1.694 1.808m5.978-17.86a4.25 4.25 0 1 0 0-7.392c.428.508.77 1.093 1.001 1.73a2.25 2.25 0 1 1 0 3.928a5.7 5.7 0 0 1-1 1.733m.522 17.86a6.5 6.5 0 0 0 8.078-6.307v-7a2.5 2.5 0 0 0-2.5-2.5h-3.377a4 4 0 0 1 .846 2h2.53a.5.5 0 0 1 .5.5v7a4.5 4.5 0 0 1-4.383 4.499a8 8 0 0 1-1.694 1.808M3 15.5A2.5 2.5 0 0 1 5.5 13h8a2.5 2.5 0 0 1 2.5 2.5v7a6.5 6.5 0 1 1-13 0zm2.5-.5a.5.5 0 0 0-.5.5v7a4.5 4.5 0 1 0 9 0v-7a.5.5 0 0 0-.5-.5zm1.75-7.75a2.25 2.25 0 1 1 4.5 0a2.25 2.25 0 0 1-4.5 0M9.5 3a4.25 4.25 0 1 0 0 8.5a4.25 4.25 0 0 0 0-8.5"
              strokeWidth={1}
              stroke="currentColor"></path>
          </svg>
        );
      case 'Identität':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 512 512">
            <path
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={32}
              d="M402 168c-2.93 40.67-33.1 72-66 72s-63.12-31.32-66-72c-3-42.31 26.37-72 66-72s69 30.46 66 72"></path>
            <path
              fill="none"
              stroke="currentColor"
              strokeMiterlimit={10}
              strokeWidth={32}
              d="M336 304c-65.17 0-127.84 32.37-143.54 95.41c-2.08 8.34 3.15 16.59 11.72 16.59h263.65c8.57 0 13.77-8.25 11.72-16.59C463.85 335.36 401.18 304 336 304Z"></path>
            <path
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={32}
              d="M200 185.94c-2.34 32.48-26.72 58.06-53 58.06s-50.7-25.57-53-58.06C91.61 152.15 115.34 128 147 128s55.39 24.77 53 57.94"></path>
            <path
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeMiterlimit={10}
              strokeWidth={32}
              d="M206 306c-18.05-8.27-37.93-11.45-59-11.45c-52 0-102.1 25.85-114.65 76.2c-1.65 6.66 2.53 13.25 9.37 13.25H154"></path>
          </svg>
        );
      case 'Einkommen':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 24 24">
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth={1}
              d="M1 5h22v14H1zm1 4a3 3 0 0 0 3-3m-3 9a3 3 0 0 1 3 3m17-9a3 3 0 0 1-3-3m3 9a3 3 0 0 0-3 3m-7-2c1.657 0 3-1.79 3-4s-1.343-4-3-4s-3 1.79-3 4s1.343 4 3 4Z"></path>
          </svg>
        );
      case 'Kapital':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 32 32">
            <path
              fill="currentColor"
              d="M21 4c-1.793 0-3.418.336-4.688.969S14 6.633 14 8v4c0 .129.043.254.063.375A12.2 12.2 0 0 0 11 12c-1.793 0-3.418.336-4.688.969S4 14.633 4 16v8c0 1.367 1.043 2.398 2.313 3.031C7.582 27.664 9.207 28 11 28s3.418-.336 4.688-.969C16.956 26.398 18 25.367 18 24v-.406A11.7 11.7 0 0 0 21 24c1.793 0 3.418-.336 4.688-.969C26.956 22.398 28 21.367 28 20V8c0-1.367-1.043-2.398-2.313-3.031C24.419 4.336 22.794 4 21 4m0 2c1.523 0 2.879.328 3.781.781S26 7.711 26 8s-.316.766-1.219 1.219C23.88 9.672 22.523 10 21 10s-2.879-.328-3.781-.781S16 8.289 16 8s.316-.766 1.219-1.219C18.12 6.328 19.477 6 21 6m-5 4.844c.105.058.203.133.313.187c1.269.633 2.894.969 4.687.969s3.418-.336 4.688-.969c.109-.054.207-.129.312-.187V12c0 .29-.316.766-1.219 1.219c-.902.453-2.258.781-3.781.781s-2.879-.328-3.781-.781S16 12.289 16 12zM11 14c1.523 0 2.879.328 3.781.781S16 15.711 16 16s-.316.766-1.219 1.219c-.902.453-2.258.781-3.781.781s-2.879-.328-3.781-.781S6 16.289 6 16s.316-.766 1.219-1.219C8.12 14.328 9.477 14 11 14m15 .844V16c0 .29-.316.766-1.219 1.219c-.902.453-2.258.781-3.781.781a9.5 9.5 0 0 1-3-.469V16c0-.129-.043-.254-.063-.375c.93.242 1.961.375 3.063.375c1.793 0 3.418-.336 4.688-.969c.109-.054.207-.129.312-.187m-20 4c.105.058.203.133.313.187C7.582 19.664 9.207 20 11 20s3.418-.336 4.688-.969c.109-.054.207-.129.312-.187V20c0 .29-.316.766-1.219 1.219c-.902.453-2.258.781-3.781.781s-2.879-.328-3.781-.781S6 20.289 6 20zm20 0V20c0 .29-.316.766-1.219 1.219c-.902.453-2.258.781-3.781.781c-1.137 0-2.164-.16-3-.438v-1.937c.918.242 1.918.375 3 .375c1.793 0 3.418-.336 4.688-.969c.109-.054.207-.129.312-.187m-20 4c.105.058.203.133.313.187C7.582 23.664 9.207 24 11 24s3.418-.336 4.688-.969c.109-.054.207-.129.312-.187V24c0 .29-.316.766-1.219 1.219c-.902.453-2.258.781-3.781.781s-2.879-.328-3.781-.781S6 24.289 6 24z"
              strokeWidth={1}
              stroke="currentColor"></path>
          </svg>
        );
      case 'Verbindlichkeiten':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 512 512">
            <rect
              width={416}
              height={320}
              x={48}
              y={96}
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={32}
              rx={56}
              ry={56}></rect>
            <path
              fill="none"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth={60}
              d="M48 192h416M128 300h48v20h-48z"></path>
          </svg>
        );
      case 'Objekt':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 24 24">
            <path
              fill="currentColor"
              fillRule="evenodd"
              d="M16.25 3.75v1.69l2 1.6V3.75zm3.5 4.49V3.5c0-.69-.56-1.25-1.25-1.25H16c-.69 0-1.25.56-1.25 1.25v.74l-.407-.326a3.75 3.75 0 0 0-4.686 0l-8.125 6.5a.75.75 0 0 0 .937 1.172l.781-.626v10.29H2a.75.75 0 0 0 0 1.5h20a.75.75 0 0 0 0-1.5h-1.25V10.96l.782.626a.75.75 0 0 0 .936-1.172zm-.5 1.52l-5.844-4.675a2.25 2.25 0 0 0-2.812 0L4.75 9.76v11.49h3.5v-4.3c0-.664 0-1.237.062-1.696c.066-.492.215-.963.597-1.345s.854-.531 1.345-.597c.459-.062 1.032-.062 1.697-.062h.098c.665 0 1.238 0 1.697.062c.492.066.963.215 1.345.597s.531.853.597 1.345c.062.459.062 1.032.062 1.697v4.299h3.5zm-5 11.49V17c0-.728-.002-1.2-.048-1.546c-.044-.325-.114-.427-.172-.484s-.159-.128-.484-.172c-.347-.046-.818-.048-1.546-.048s-1.2.002-1.546.048c-.325.044-.427.115-.484.172s-.128.159-.172.484c-.046.347-.048.818-.048 1.546v4.25zM12 8.25a1.25 1.25 0 1 0 0 2.5a1.25 1.25 0 0 0 0-2.5M9.25 9.5a2.75 2.75 0 1 1 5.5 0a2.75 2.75 0 0 1-5.5 0"
              clipRule="evenodd"></path>
          </svg>
        );
      case 'Benutzerdefiniert':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 20 20">
            <path
              fill="currentColor"
              d="M9.467 0c3.184 0 5.765 2.566 5.765 5.732a5.7 5.7 0 0 1-2.02 4.358q.405.2.738.403q.716.435 1.49 1.079a.685.685 0 0 1 .086.969a.694.694 0 0 1-.975.086a11 11 0 0 0-1.322-.96a11 11 0 0 0-1.405-.703a5.8 5.8 0 0 1-2.357.5a5.8 5.8 0 0 1-2.58-.605l-.042.02c-1.95.756-3.373 1.874-4.292 3.358c-.922 1.489-1.299 3.153-1.13 5.014a.69.69 0 0 1-.628.746a.69.69 0 0 1-.75-.623c-.195-2.152.249-4.113 1.33-5.858c.95-1.536 2.347-2.73 4.174-3.582a5.7 5.7 0 0 1-1.846-4.202C3.703 2.566 6.283 0 9.467 0m7.401 12.693c.38 0 .688.31.688.691v1.752h1.752a.69.69 0 0 1 .692.689a.69.69 0 0 1-.692.687h-1.752v1.753a.69.69 0 0 1-.688.691a.69.69 0 0 1-.688-.691v-1.753h-1.752a.69.69 0 0 1-.692-.687c0-.38.31-.688.692-.688l1.752-.001v-1.752a.69.69 0 0 1 .688-.691m-7.4-11.317c-2.42 0-4.382 1.95-4.382 4.356s1.962 4.357 4.381 4.357s4.381-1.95 4.381-4.357s-1.961-4.356-4.38-4.356"></path>
          </svg>
        );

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
                  <Flex align={'center'}>{categoryIcon(currentSlot?.name)}</Flex>
                  <Box>
                    <Text c={'#fff'}> {currentSlot?.name}</Text>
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
                      onClick={() => slotChangeHandler(slot?.id)}
                      leftSection={categoryIcon(slot?.name)}
                      rightSection={
                        slot?.name === currentSlot?.name ? (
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
                      key={slot?.name}>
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
                  categoryId={currentSlot?.id}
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
