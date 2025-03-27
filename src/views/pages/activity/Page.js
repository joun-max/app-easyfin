import { Box, CircularProgress, Container, Paper, Stack, Typography } from '@mui/material';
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
import moment from 'moment';
import Image from 'next/image';
import NoRecord from '@/images/NoRecord.jpg';

const Page = ({ titleSection = true }) => {
  const [emptyActivity, setEmptyActivity] = useState(false);
  const [activities, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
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
    console.log(groupedData);
    return groupedData;
  };
  const getLogs = async () => {
    try {
      let res = await getActivityLogs();
      if (res && res.success) {
        if (res?.data?.activities.length === 0) {
          setEmptyActivity(true);
        }
        setActivity(groupByDate(res?.data?.activities));
      } else {
        toast.error('Failed');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getLogs();
  }, []);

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
          {activities && activities?.today && activities?.today.length > 0 && (
            <>
              <Typography mb={3} variant="body2" paddingLeft={'1.2rem'}>
                Today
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
                    {activities?.today.map((activity) => {
                      return (
                        <TimelineItem>
                          <TimelineSeparator>
                            <TimelineDot>
                              {/* <Box
                                  sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center'
                                  }}>
                                  <Image
                                    src={activity?.userId?.avatar?.url}
                                    width={20}
                                    height={20}
                                    style={{ objectFit: 'contain' }}
                                    alt={'userProfle'}
                                  />
                                </Box> */}
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width={15}
                                height={15}
                                viewBox="0 0 24 24">
                                <path
                                  fill="currentColor"
                                  d="M6.5 7.5a5.5 5.5 0 1 1 11 0a5.5 5.5 0 0 1-11 0M3 19a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3H3z"></path>
                              </svg>
                            </TimelineDot>
                            <TimelineConnector />
                          </TimelineSeparator>
                          <TimelineContent>
                            <ActivityTemplate
                              eventType={activity?.eventType}
                              modelType={activity?.module}
                              moduleId={activity?.moduleId}
                              userId={activity?.userRoleId?._id}
                              createdAt={moment(activity.createdAt).format('LT')}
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
                Yesterday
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
                    {activities?.yesterday.map((activity) => {
                      return (
                        <TimelineItem>
                          {console.log('METADAT', {
                            ...activity?.metadata,
                            ...activity?.userRoleId?.userId
                          })}
                          <TimelineSeparator>
                            <TimelineDot>
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width={15}
                                height={15}
                                viewBox="0 0 24 24">
                                <path
                                  fill="currentColor"
                                  d="M6.5 7.5a5.5 5.5 0 1 1 11 0a5.5 5.5 0 0 1-11 0M3 19a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3H3z"></path>
                              </svg>
                            </TimelineDot>
                            <TimelineConnector />
                          </TimelineSeparator>
                          <TimelineContent>
                            <ActivityTemplate
                              eventType={activity?.eventType}
                              modelType={activity?.module}
                              moduleId={activity?.moduleId}
                              userId={activity?.userId?._id}
                              createdAt={moment(activity.createdAt).format('LT')}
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
                          {activities?.older[oldActivity].map((activity) => {
                            return (
                              <TimelineItem>
                                <TimelineSeparator>
                                  <TimelineDot>
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width={15}
                                      height={15}
                                      viewBox="0 0 24 24">
                                      <path
                                        fill="currentColor"
                                        d="M6.5 7.5a5.5 5.5 0 1 1 11 0a5.5 5.5 0 0 1-11 0M3 19a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3H3z"></path>
                                    </svg>
                                  </TimelineDot>
                                  <TimelineConnector />
                                </TimelineSeparator>
                                <TimelineContent>
                                  <ActivityTemplate
                                    eventType={activity?.eventType}
                                    modelType={activity?.module}
                                    moduleId={activity?.moduleId}
                                    userId={activity?.userId?._id}
                                    createdAt={moment(activity.createdAt).format('LT')}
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
      {console.log(emptyActivity)}
      {emptyActivity && (
        <Stack direction="column" gap={'2rem'} justifyContent={'center'} alignItems={'center'}>
          <Box height={'250px'}>
            <Image
              src={NoRecord}
              width={250}
              height={250}
              alt="no record"
              style={{ width: '100%', height: 'auto' }}
            />
          </Box>
          <Box>
            <Typography as="h4" variant="body1">
              {' '}
              No activity found
            </Typography>
          </Box>
        </Stack>
      )}
      {console.log('activities', activities)}

      <ToastContainer />
    </>
  );
};

export default Page;
