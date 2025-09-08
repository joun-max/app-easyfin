import React from 'react';

import Image from 'next/image';
import { FormatNumber } from '@/utils/Formator';
import moment from 'moment';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

import { Flex, Box, Tooltip, Text } from '@mantine/core';
import { Typography } from '@mui/material';
import { useRouter } from 'next/router';

const SavedOfferPopover = ({
  offers,
  applicationId,
  setEp2FilteredOffers,
  setEp2Offers,
  activeOffer,
  close,
  setActiveOfferDetails
}) => {
  const combinedOffers = offers;

  let rows = React.useMemo(() => {
    if (!Array.isArray(combinedOffers)) return [];

    const flat = combinedOffers.flat();

    return flat.sort((a, b) => {
      const valA = a['sollZins'];
      const valB = b['sollZins'];

      // handle numbers and strings safely
      if (typeof valA === 'number' && typeof valB === 'number') {
        return valA - valB;
      }

      return String(valA).localeCompare(String(valB));
    });
  }, [combinedOffers]);

  return (
    <>
      {rows.map((row, index) => (
        <Row
          row={row}
          key={row.field}
          index={index}
          applicationId={applicationId}
          activeOffer={row?.id === activeOffer}
          close={close}
          setActiveOfferDetails={setActiveOfferDetails}
        />
      ))}
    </>
  );
};

export default SavedOfferPopover;

const Row = ({ row, index, applicationId, activeOffer, close, setActiveOfferDetails }) => {
  const route = useRouter();

  const changeOffer = () => {
    close(false);
    setActiveOfferDetails(row);
    route.push(`/manage/documents/${applicationId}?offerId=${row?.id}`);
  };

  return (
    <>
      <Box
        className={activeOffer ? 'offer-popover-box active' : 'offer-popover-box'}
        onClick={() => changeOffer(row)}>
        <Flex direction={'column'} gap={16}>
          <Flex direction={'row'} justify={'space-between'}>
            <Box>
              <Flex
                direction={'row'}
                alignItems={'center'}
                gap={3}
                data-productProviderId={row?.produktAnbieter?.produktAnbieterId}>
                <Box flexShrink={0}>
                  <Box sx={{ borderRadius: '8px', boxShadow: 4 }}>
                    <Image
                      src={row?.produktAnbieter?._links?.logo?.href}
                      width={20}
                      height={20}
                      //   sx={{ width: '100%', height: 'auto' }}
                      alt={`${row?.produktAnbieter?.produktAnbieterId}`}
                    />
                  </Box>
                </Box>
                <Box>
                  <Tooltip label={row?.produktAnbieter?.name}>
                    <Typography
                      as="p"
                      variant="label4"
                      color={'primary'}
                      sx={{
                        width: 200,
                        overflow: 'hidden',
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis'
                      }}>
                      {row?.produktAnbieter?.name}
                    </Typography>
                  </Tooltip>
                  <Flex direction={'row'} alignItems={'center'} gap={4}>
                    <Typography variant="label1" as="p">
                      {row?.pool?.label}
                    </Typography>
                    <Typography variant="label4" as="p" sx={{ fontSize: '12px' }}>
                      ({row?.pool?.caseId})
                    </Typography>
                  </Flex>
                </Box>
              </Flex>
            </Box>
            <Box>
              <Text
                fw={400}
                size={'11px'}
                mb={2}
                style={{
                  color: 'var(--mantine-color-grey-3)'
                }}>
                Soll / Effektiv
              </Text>
              <Text fw={500} size={'14px'}>
                {FormatNumber(row?.sollZins)} % / {FormatNumber(row?.effektivZins)} %
              </Text>
            </Box>
            <Box>
              {activeOffer ? (
                <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24">
                  <path
                    fill="var(--mantine-color-brand-5)"
                    fillRule="evenodd"
                    d="M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18m-.232-5.36l5-6l-1.536-1.28l-4.3 5.159l-2.225-2.226l-1.414 1.414l3 3l.774.774z"
                    clipRule="evenodd"></path>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10s-4.477 10-10 10m0-2a8 8 0 1 0 0-16a8 8 0 0 0 0 16"></path>
                </svg>
              )}
            </Box>
          </Flex>
          <Flex direction={'row'} alignItems={'center'} gap={24}>
            <Box>
              <Text
                fw={400}
                size={'11px'}
                mb={2}
                style={{
                  color: 'var(--mantine-color-grey-3)'
                }}>
                Rate monatlich
              </Text>
              <Text fw={500} size={'14px'}>
                {FormatNumber(row?.sollZins)} % / {FormatNumber(row?.effektivZins)} %
                {FormatNumber(row?.rateMonatlich)} €
              </Text>
            </Box>
            <Box>
              <Text
                fw={400}
                size={'11px'}
                mb={2}
                style={{
                  color: 'var(--mantine-color-grey-3)'
                }}>
                Darlehens-summe
              </Text>
              <Text fw={500} size={'14px'}>
                {FormatNumber(row?.darlehensSumme)} €
              </Text>
            </Box>
            <Box>
              <Text
                fw={400}
                size={'11px'}
                mb={2}
                style={{
                  color: 'var(--mantine-color-grey-3)'
                }}>
                Annahmefrist
              </Text>
              <Text fw={500} size={'14px'}>
                {moment(row?.annahmeFrist).format('DD.MM.YYYY')}
              </Text>
            </Box>
          </Flex>
        </Flex>
      </Box>
    </>
  );
};
