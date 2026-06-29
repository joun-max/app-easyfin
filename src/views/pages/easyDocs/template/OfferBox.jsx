import { FormatNumber } from '@/utils/Formator';
import { Box, Popper, Stack, Tooltip, Typography, useMediaQuery } from '@mui/material';
import moment from 'moment';
import Image from 'next/image';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';

function OfferBox({
  activeOffer,
  offers,
  activeOfferDetails,
  setActiveOffer,
  setActiveOfferDetails
}) {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const route = useRouter();
  const [updatedOffers, setUpdatedOffer] = useState([]);

  const changeOffer = (row) => {
    setAnchorEl(null);
    setActiveOfferDetails(row);
    setActiveOffer(row?.id);
    // route.push(`/easydocs/${route?.query?.id}`);
  };
  const handleClick = (event) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popper' : undefined;

  const moveActiveToTop = (arr, activeId) => {
    if (!arr || !activeId) return arr;

    const index = arr.findIndex((item) => item.id === activeId);

    if (index === -1) return arr; // not found

    const updated = [...arr];
    const [selected] = updated.splice(index, 1);
    updated.unshift(selected);

    return updated;
  };

  useEffect(() => {
    let update = moveActiveToTop(offers, activeOffer);
    setUpdatedOffer(update);
  }, [activeOffer]);
  return (
    <>
      <Box
        className="offer_alert"
        onClick={handleClick}
        id={activeOffer ? activeOffer : 'no_active_offer'}>
        <OfferDetails details={activeOfferDetails} />
      </Box>

      <Popper id={id} open={open} anchorEl={anchorEl} placement="bottom-start" sx={{ zIndex: 11 }}>
        <Box className="offer_poper">
          {updatedOffers &&
            Array.isArray(updatedOffers) &&
            updatedOffers.length > 0 &&
            updatedOffers.map((row, i) => {
              return (
                <Box
                  className={
                    activeOffer === row?.id ? 'offer-popover-box active' : 'offer-popover-box'
                  }
                  key={`offer_${i}`}
                  onClick={() => changeOffer(row)}>
                  <Stack direction={'column'} gap={4}>
                    <Stack direction={'row'} justifyContent={'space-between'}>
                      <Box>
                        <Stack
                          direction={'row'}
                          alignItems={'center'}
                          gap={2}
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
                            <Stack direction={'row'} alignItems={'center'} gap={4}>
                              <Typography variant="label1" as="p">
                                {row?.pool?.label}
                              </Typography>
                              <Typography variant="label4" as="p" sx={{ fontSize: '12px' }}>
                                ({row?.pool?.caseId})
                              </Typography>
                            </Stack>
                          </Box>
                        </Stack>
                      </Box>
                      <Box>
                        <Typography
                          fontWeight={400}
                          fontSize={'11px'}
                          style={{
                            color: 'var(--mantine-color-grey-3)'
                          }}>
                          Soll / Effektiv
                        </Typography>
                        <Typography fontWeight={500} fontSize={'14px'}>
                          {FormatNumber(row?.sollZins)} % / {FormatNumber(row?.effektivZins)} %
                        </Typography>
                      </Box>
                      <Box>
                        {activeOffer === row?.id ? (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={25}
                            height={25}
                            viewBox="0 0 24 24">
                            <path
                              fill="#1a83cb"
                              fillRule="evenodd"
                              d="M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18m-.232-5.36l5-6l-1.536-1.28l-4.3 5.159l-2.225-2.226l-1.414 1.414l3 3l.774.774z"
                              clipRule="evenodd"></path>
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={25}
                            height={25}
                            viewBox="0 0 24 24">
                            <path
                              fill="currentColor"
                              d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10s-4.477 10-10 10m0-2a8 8 0 1 0 0-16a8 8 0 0 0 0 16"></path>
                          </svg>
                        )}
                      </Box>
                    </Stack>
                    <Stack
                      direction={'row'}
                      alignItems={'center'}
                      justifyContent="space-between"
                      gap={2}>
                      <Box>
                        <Typography
                          fontWeight={400}
                          fontSize={'11px'}
                          style={{
                            color: 'var(--mantine-color-grey-3)'
                          }}>
                          Rate monatlich
                        </Typography>
                        <Typography fontWeight={500} fontSize={'14px'}>
                          {FormatNumber(row?.rateMonatlich)} €
                        </Typography>
                      </Box>
                      <Box>
                        <Typography
                          fontWeight={400}
                          fontSize={'11px'}
                          style={{
                            color: 'var(--mantine-color-grey-3)'
                          }}>
                          Darlehens-summe
                        </Typography>
                        <Typography fontWeight={500} fontSize={'14px'}>
                          {FormatNumber(row?.darlehensSumme)} €
                        </Typography>
                      </Box>
                      <Box>
                        <Typography
                          fontWeight={400}
                          fontSize={'11px'}
                          style={{
                            color: 'var(--mantine-color-grey-3)'
                          }}>
                          Annahmefrist
                        </Typography>
                        <Typography fontWeight={500} fontSize={'14px'}>
                          {moment(row?.annahmeFrist).format('DD.MM.YYYY')}
                        </Typography>
                      </Box>
                    </Stack>
                  </Stack>
                </Box>
              );
            })}
        </Box>
      </Popper>
    </>
  );
}

export default OfferBox;

const OfferDetails = ({ details }) => {
  const down13 = useMediaQuery((theme) => theme.breakpoints.down(1300));
  return (
    <>
      <Box>
        <Image
          src={details?.produktAnbieter?._links?.logo?.href}
          width={20}
          height={20}
          //   sx={{ width: '100%', height: 'auto' }}
          alt={`${details?.produktAnbieter?.produktAnbieterId}`}
        />
      </Box>
      <Box>
        <Tooltip title={details?.produktAnbieter?.name} arrow placement="top">
          <Typography
            as="p"
            variant="subtitle2"
            mb={1}
            sx={{
              width: '150px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
            {details?.produktAnbieter?.name}
          </Typography>
        </Tooltip>
        <Typography as="p" variant="subtitle1">
          {details?.pool?.label} {!down13 && `(${details?.pool?.caseId})`} ·{' '}
          {FormatNumber(details?.sollZins)} % / {FormatNumber(details?.effektivZins)} %
        </Typography>
      </Box>
    </>
  );
};
