import { Box, Button, CircularProgress, Container, Paper, Stack, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import Timeline from '@mui/lab/Timeline';
import TimelineItem, { timelineItemClasses } from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import Link from 'next/link';
import ActivityTemplate from '@/views/pages/activity/ActivityTemplate';
import { toast, ToastContainer } from 'react-toastify';
import { getActivityLogs } from '@/services/api/private';
import moment from '@/utils/momentWithLocale';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import LocalServices from '@/services/LocalServices';
import { useRouter } from 'next/router';
import NoRecord from '@/images/NoRecord.jpg';
import Translations from '@/layouts/components/Translations';

const Page = ({ titleSection = true, more = true, company = false, partnerId, close }) => {
  const router = useRouter();
  const { partner } = router?.query || partnerId;
  const { setRecentActivity, recentActivity } = useAuth();
  const [activities, setActivity] = useState(null);
  const [activityLength, setActivityLength] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(more);
  const groupByDate = (data) => {
    const groupedData = {
      today: [],
      yesterday: [],
      older: {}
    };

    const today = moment().startOf('day');
    const yesterday = moment().subtract(1, 'day').startOf('day');

    data.forEach((item) => {
      const createdAt = moment(item.createdAt);
      if (createdAt.isSame(today, 'day')) {
        groupedData.today.push(item);
      } else if (createdAt.isSame(yesterday, 'day')) {
        groupedData.yesterday.push(item);
      } else {
        const dateStr = createdAt.format('YYYY-MM-DD');
        if (!groupedData.older[dateStr]) {
          groupedData.older[dateStr] = [];
        }
        groupedData.older[dateStr].push(item);
      }
    });

    return groupedData;
  };
  const getLogs = async (pageNum = 1, append = false) => {
    try {
      let res = await getActivityLogs({
        page: pageNum,
        partner: !company ? partner || partnerId : undefined
      });

      if (res && res.success) {
        const newLogs = groupByDate(res?.data?.activities);
        setActivityLength(res?.data?.activities && res?.data?.activities.length);
        setActivity((prev) => {
          if (!append || !prev) return newLogs;
          // Merge older logs correctly
          const mergedOlder = { ...prev.older };

          Object.keys(newLogs.older).forEach((date) => {
            if (mergedOlder[date]) {
              mergedOlder[date] = [...mergedOlder[date], ...newLogs.older[date]];
            } else {
              mergedOlder[date] = newLogs.older[date];
            }
          });

          return {
            today: [...prev.today, ...newLogs.today],
            yesterday: [...prev.yesterday, ...newLogs.yesterday],
            older: mergedOlder
          };
        });

        if (pageNum === 1 && !partner) {
          setRecentActivity(newLogs);
        }

        if (res.data.activities.length < (pageNum === 1 ? 20 : 10)) {
          setHasMore(false); // No more data if less than expected limit
        }
      } else {
        toast.error('Failed to load logs');
      }
    } catch (error) {
      toast.error(error.message || 'Error fetching logs');
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch on mount
  useEffect(() => {
    getLogs(1);
  }, [router]);

  // Load More Handler
  const loadMore = () => {
    if (hasMore) {
      setPage((prevPage) => {
        const nextPage = prevPage + 1;
        getLogs(nextPage, true);
        return nextPage;
      });
    }
  };

  return (
    <>
      {loading && !activities && (
        <Stack
          direction="column"
          justifyContent="center"
          alignItems="center"
          sx={{ minHeight: '43vh' }}>
          <CircularProgress />
        </Stack>
      )}
      {!loading && activities && (
        <>
          <Stack direction="row" justifyContent={'flex-end'}>
            {typeof window !== 'undefined' && window.history.length > 1 && (
              <Button variant="outlined" color="secondary" onClick={() => router.back()}>
                <Translations text="COMMON.BACK"/>
              </Button>
            )}
          </Stack>
          {activities && activities?.today && activities?.today.length > 0 && (
            <>
              <Typography mb={3} variant="body2" paddingLeft={'1.2rem'}>
                <Translations text="ACTIVITY.TODAY" />
              </Typography>
              <Timeline
                sx={{
                  [`& .${timelineItemClasses.root}:before`]: {
                    flex: 0,
                    padding: 0
                  }
                }}>
                {activities && activities.today && activities.today.length > 0 && (
                  <>
                    {activities?.today.map((activity, index) => {
                      return (
                        <TimelineItem key={`activity_${index}`}>
                          <TimelineSeparator>
                            {activity?.userRoleId?.userId?.avatar?.url &&
                            ['image/webp', 'image/png', 'image/jpg', 'image/jpeg'].includes(
                              activity?.userRoleId?.userId?.avatar?.fileType
                            ) ? (
                              <TimelineDot
                                sx={{
                                  fontSize: '14px',
                                  width: '35px',
                                  height: '35px',
                                  margin: '3px 0',
                                  padding: '0px',
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  fontWeight: 'bold'
                                }}>
                                <Image
                                  src={activity?.userRoleId?.userId?.avatar?.url}
                                  width={35}
                                  height={35}
                                  alt="profilepic"
                                  objectFit="contain"
                                  style={{
                                    borderWidth: '0px',
                                    width: '100%',
                                    height: '100%',
                                    borderRadius: '50%',
                                    objectFit: 'contain'
                                  }}
                                />
                              </TimelineDot>
                            ) : (
                              <TimelineDot
                                sx={{
                                  fontSize: '14px',
                                  width: '30px',
                                  height: '30px',
                                  backgroundColor: accountName(
                                    activity?.userRoleId?.userId?.firstName ?? '',
                                    activity?.userRoleId?.userId?.lastName ?? ''
                                  ).color,
                                  margin: '3px 0',
                                  color: 'white',
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  fontWeight: 'bold'
                                }}>
                                {accountName(
                                  activity?.userRoleId?.userId?.firstName ?? '',
                                  activity?.userRoleId?.userId?.lastName ?? ''
                                ).initials ? (
                                  accountName(
                                    activity?.userRoleId?.userId?.firstName ?? '',
                                    activity?.userRoleId?.userId?.lastName ?? ''
                                  ).initials
                                ) : (
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width={28}
                                    height={28}
                                    viewBox="0 0 24 24">
                                    <path
                                      fill="currentColor"
                                      d="M12 4a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7M6.5 7.5a5.5 5.5 0 1 1 11 0a5.5 5.5 0 0 1-11 0M3 19a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3H3zm5-3a3 3 0 0 0-3 3v1h14v-1a3 3 0 0 0-3-3z"></path>
                                  </svg>
                                )}
                              </TimelineDot>
                            )}

                            {activities.today.length !== index + 1 && <TimelineConnector />}
                          </TimelineSeparator>
                          <TimelineContent
                            sx={{
                              padding: '0 16px 6px !important',
                              marginTop: '0 !important'
                            }}>
                            <ActivityTemplate
                              close={close}
                              loggedInUser={LocalServices.getServices('user')?.roleId}
                              eventType={activity?.eventType}
                              modelType={activity?.module}
                              moduleId={activity?.moduleId}
                              userId={activity?.userRoleId?.userId?._id}
                              userRoleId={activity?.userRoleId?._id}
                              createdAt={moment(activity.createdAt).format('LT')}
                              toolTipDate={moment(activity.createdAt).format('LLLL')}
                              metaData={{
                                caseId: activity?.caseId,
                                ...activity?.userRoleId?.userId,
                                ...activity?.metadata
                              }}
                            />
                          </TimelineContent>
                        </TimelineItem>
                      );
                    })}
                  </>
                )}
              </Timeline>
            </>
          )}

          {activities && activities?.yesterday && activities?.yesterday.length > 0 && (
            <>
              <Typography mb={3} variant="body2" paddingLeft={'1.2rem'}>
                <Translations text="ACTIVITY.YESTERDAY" />
              </Typography>
              <Timeline
                sx={{
                  [`& .${timelineItemClasses.root}:before`]: {
                    flex: 0,
                    padding: 0
                  }
                }}>
                {activities && activities?.yesterday && activities?.yesterday.length > 0 && (
                  <>
                    {activities?.yesterday.map((activity, index) => {
                      return (
                        <TimelineItem key={`activity_yesterday_${index}`}>
                          <TimelineSeparator>
                            {activity?.userRoleId?.userId?.avatar?.url &&
                            ['image/webp', 'image/png', 'image/jpg', 'image/jpeg'].includes(
                              activity?.userRoleId?.userId?.avatar?.fileType
                            ) ? (
                              <TimelineDot
                                sx={{
                                  fontSize: '14px',
                                  width: '35px',
                                  height: '35px',
                                  margin: '3px 0',
                                  padding: '0px',
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  fontWeight: 'bold'
                                }}>
                                <Image
                                  src={activity?.userRoleId?.userId?.avatar?.url}
                                  width={35}
                                  height={35}
                                  alt="profilepic"
                                  objectFit="contain"
                                  style={{
                                    borderWidth: '0px',
                                    width: '100%',
                                    height: '100%',
                                    borderRadius: '50%',
                                    objectFit: 'contain'
                                  }}
                                />
                              </TimelineDot>
                            ) : (
                              <TimelineDot
                                sx={{
                                  fontSize: '14px',
                                  width: '30px',
                                  height: '30px',
                                  backgroundColor: accountName(
                                    activity?.userRoleId?.userId?.firstName ?? '',
                                    activity?.userRoleId?.userId?.lastName ?? ''
                                  ).color,
                                  margin: '3px 0',
                                  color: 'white',
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  fontWeight: 'bold'
                                }}>
                                {accountName(
                                  activity?.userRoleId?.userId?.firstName ?? '',
                                  activity?.userRoleId?.userId?.lastName ?? ''
                                ).initials ? (
                                  accountName(
                                    activity?.userRoleId?.userId?.firstName ?? '',
                                    activity?.userRoleId?.userId?.lastName ?? ''
                                  ).initials
                                ) : (
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width={28}
                                    height={28}
                                    viewBox="0 0 24 24">
                                    <path
                                      fill="currentColor"
                                      d="M12 4a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7M6.5 7.5a5.5 5.5 0 1 1 11 0a5.5 5.5 0 0 1-11 0M3 19a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3H3zm5-3a3 3 0 0 0-3 3v1h14v-1a3 3 0 0 0-3-3z"></path>
                                  </svg>
                                )}
                              </TimelineDot>
                            )}
                            {activities.yesterday.length !== index + 1 && <TimelineConnector />}
                          </TimelineSeparator>
                          <TimelineContent
                            sx={{ padding: '0 16px 6px !important', marginTop: '0 !important' }}>
                            <ActivityTemplate
                              close={close}
                              loggedInUser={LocalServices.getServices('user')?.roleId}
                              eventType={activity?.eventType}
                              modelType={activity?.module}
                              moduleId={activity?.moduleId}
                              userId={activity?.userRoleId?.userId?._id}
                              userRoleId={activity?.userRoleId?._id}
                              createdAt={moment(activity.createdAt).format('LT')}
                              toolTipDate={moment(activity.createdAt).format('LLLL')}
                              metaData={{
                                caseId: activity?.caseId,
                                ...activity?.userRoleId?.userId,
                                ...activity?.metadata
                              }}
                            />
                          </TimelineContent>
                        </TimelineItem>
                      );
                    })}
                  </>
                )}
              </Timeline>
            </>
          )}

          {activities && activities?.older && Object.keys(activities?.older).length > 0 && (
            <>
              {Object.keys(activities?.older).map((oldActivity) => {
                if (oldActivity) {
                  return (
                    <>
                      <Typography mb={3} variant="body2" paddingLeft={'1.2rem'}>
                        {moment(oldActivity).format('LL')}
                      </Typography>
                      <Timeline
                        sx={{
                          [`& .${timelineItemClasses.root}:before`]: {
                            flex: 0,
                            padding: 0
                          }
                        }}>
                        <>
                          {activities?.older[oldActivity].map((activity, index) => {
                            return (
                              <TimelineItem key={`activity_oler_${index}`}>
                                <TimelineSeparator>
                                  {activity?.userRoleId?.userId?.avatar?.url &&
                                  ['image/webp', 'image/png', 'image/jpg', 'image/jpeg'].includes(
                                    activity?.userRoleId?.userId?.avatar?.fileType
                                  ) ? (
                                    <TimelineDot
                                      sx={{
                                        fontSize: '14px',
                                        width: '35px',
                                        height: '35px',
                                        margin: '3px 0',
                                        padding: '0px',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        fontWeight: 'bold'
                                      }}>
                                      <Image
                                        src={activity?.userRoleId?.userId?.avatar?.url}
                                        width={35}
                                        height={35}
                                        alt="profilepic"
                                        objectFit="contain"
                                        style={{
                                          borderWidth: '0px',
                                          width: '100%',
                                          height: '100%',
                                          borderRadius: '50%',
                                          objectFit: 'contain'
                                        }}
                                      />
                                    </TimelineDot>
                                  ) : (
                                    <TimelineDot
                                      sx={{
                                        fontSize: '14px',
                                        width: '30px',
                                        height: '30px',
                                        backgroundColor: accountName(
                                          activity?.userRoleId?.userId?.firstName ?? '',
                                          activity?.userRoleId?.userId?.lastName ?? ''
                                        ).color,
                                        margin: '3px 0',
                                        color: 'white',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        fontWeight: 'bold'
                                      }}>
                                      {accountName(
                                        activity?.userRoleId?.userId?.firstName ?? '',
                                        activity?.userRoleId?.userId?.lastName ?? ''
                                      ).initials ? (
                                        accountName(
                                          activity?.userRoleId?.userId?.firstName ?? '',
                                          activity?.userRoleId?.userId?.lastName ?? ''
                                        ).initials
                                      ) : (
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          width={28}
                                          height={28}
                                          viewBox="0 0 24 24">
                                          <path
                                            fill="currentColor"
                                            d="M12 4a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7M6.5 7.5a5.5 5.5 0 1 1 11 0a5.5 5.5 0 0 1-11 0M3 19a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3H3zm5-3a3 3 0 0 0-3 3v1h14v-1a3 3 0 0 0-3-3z"></path>
                                        </svg>
                                      )}
                                    </TimelineDot>
                                  )}
                                  {activities?.older[oldActivity].length !== index + 1 && (
                                    <TimelineConnector />
                                  )}
                                </TimelineSeparator>
                                <TimelineContent
                                  sx={{
                                    padding: '0 16px 6px !important',
                                    marginTop: '0 !important'
                                  }}>
                                  <ActivityTemplate
                                    close={close}
                                    loggedInUser={LocalServices.getServices('user')?.roleId}
                                    eventType={activity?.eventType}
                                    modelType={activity?.module}
                                    moduleId={activity?.moduleId}
                                    userId={activity?.userRoleId?.userId?._id}
                                    userRoleId={activity?.userRoleId?._id}
                                    createdAt={moment(activity.createdAt).format('LT')}
                                    toolTipDate={moment(activity.createdAt).format('LLLL')}
                                    metaData={{
                                      caseId: activity?.caseId,
                                      ...activity?.userRoleId?.userId,
                                      ...activity?.metadata
                                    }}
                                  />
                                </TimelineContent>
                              </TimelineItem>
                            );
                          })}
                        </>
                      </Timeline>
                    </>
                  );
                }
              })}
            </>
          )}
        </>
      )}
      {activityLength === 0 && (
        <Stack
          direction={'column'}
          justifyContent={'center'}
          alignItems={'center'}
          minHeight={'40vh'}>
          <Box>
            <Image
              src={NoRecord}
              width={200}
              height={200}
              alt="No_record"
              style={{ width: '100%', height: 'auto' }}
            />
          </Box>
          <Typography variant="h6" as="h6">
            <Translations text="ACTIVITY.NO_ACTIVTY" />
          </Typography>
        </Stack>
      )}
      <Stack direction={'row'} justifyContent={'center'} alignItems={'center'} my={5}>
        {hasMore && activityLength > 0 && (
          <Button variant="contained" onClick={loadMore} disabled={loading}>
            {loading ? 'Loading...' : 'Load More'}
          </Button>
        )}
      </Stack>
      <ToastContainer position="bottom-left" />
    </>
  );
};

export default Page;

export const accountName = (firstName = '', lastName = '') => {
  if (firstName || lastName) {
    // let nameArry = nameTitle.split(' ');
    let FirtChar = firstName && firstName.charAt(0);
    let lastChar = lastName && lastName.charAt(0);
    let color = getColorForInitial(firstName && firstName.charAt(0));

    return { initials: `${FirtChar}${lastChar}`, color: color };
  }
  return 'NA';
};

export const getColorForInitial = (initial) => {
  return letterColors[initial.toUpperCase()] || '#000'; // Default to black if not found
};

const letterColors = {
  A: '#FF5733',
  B: '#768d57',
  C: '#3357FF',
  D: '#FF33A1',
  E: '#A133FF',
  F: '#33FFF5',
  G: '#F5FF33',
  H: '#F533FF',
  I: '#FF8C33',
  J: '#8C33FF',
  K: '#33FF8C',
  L: '#FF3333',
  M: '#1d955e',
  N: '#A1FF33',
  O: '#5733FF',
  P: '#FF3357',
  Q: '#33A1FF',
  R: '#FF5733',
  S: '#3fcf20',
  T: '#3357A1',
  U: '#A157FF',
  V: '#57A1FF',
  W: '#A1A133',
  X: '#A1FF57',
  Y: '#FF33F5',
  Z: '#33F5FF'
};
