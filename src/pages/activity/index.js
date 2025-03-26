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

const Activity = () => {
  const [activities, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const groupByDate = (data) => {
    const groupedData = {
      today: [],
      yesterday: [],
      Older: {}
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
        if (!groupedData.Older[dateStr]) {
          groupedData.Older[dateStr] = [];
        }
        groupedData.Older[dateStr].push(item);
      }
    });
    console.log(groupedData);
    return groupedData;
  };
  const getLogs = async () => {
    try {
      let res = await getActivityLogs();
      if (res && res.success) {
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
      <Stack direction="row" alignItems="center" mb={5}>
        <Typography as="p" variant="h5">
          Activities
        </Typography>
      </Stack>

      <Paper sx={{ padding: '1.5rem', maxWidth: '75%', minHeight: '50vh' }}>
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
                <Typography mb={3} variant="body2">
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
                              {console.log(activity)}
                              <ActivityTemplate
                                eventType={activity?.eventType}
                                modelType={activity?.module}
                                moduleId={activity?.moduleId}
                                userId={activity?.userId?._id}
                                createdAt={moment(activity.createdAt).format('HH:mm A')}
                                metaData={{ ...activity?.userId, ...activity?.metadata }}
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
                <Typography mb={3} variant="body2">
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
                                createdAt={moment(activity.createdAt).format('HH:mm A')}
                                metaData={{ ...activity?.metaData, ...activity?.userId }}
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
          </>
        )}
      </Paper>

      <ToastContainer />
    </>
  );
};

export default Activity;

const activityRenders = (module, action, metaData) => {
  switch (module) {
    case 'LOAN_APPLICATION':
      if (action === 'CREATED') {
      } else if (action === 'UPDATED') {
      } else if (action === 'DELETED') {
      } else if (action === 'CREATED_FROM_EP2') {
      } else if (action === 'ARCHIVED') {
      } else if (action === 'STATUS_CHANGED') {
      } else if (action === 'EXPORTED') {
      } else if (action === 'ADVISORY_CHANGED') {
      } else {
        return (
          <TimelineItem>
            <TimelineSeparator>
              <TimelineDot>
                <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M6.5 7.5a5.5 5.5 0 1 1 11 0a5.5 5.5 0 0 1-11 0M3 19a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3H3z"></path>
                </svg>
              </TimelineDot>
              <TimelineConnector />
            </TimelineSeparator>
            <TimelineContent>
              <ActivityTemplate
                actionType="Created"
                modelType={'User profile'}
                metaData={{ user: 'john doe', id: '20011' }}
              />
            </TimelineContent>
          </TimelineItem>
        );
      }
      break;

    default:
      break;
  }
};
