import { Container, Paper, Stack, Typography } from '@mui/material';
import React from 'react';
import Timeline from '@mui/lab/Timeline';
import TimelineItem, { timelineItemClasses } from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import Link from 'next/link';
import ActivityTemplate from '@/views/pages/activity/ActivityTemplate';

const Activity = () => {
  return (
    <>
      <Stack direction="row" alignItems="center" mb={5}>
        <Typography as="p" variant="h5">
          Activities
        </Typography>
      </Stack>

      <Paper sx={{ padding: '1.5rem', maxWidth: '75%' }}>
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
              <Typography as="p" variant="body2">
                John doe{' '}
                <Typography as="span" variant="body1">
                  added{' '}
                  <Link href={'#'} style={{ textDecoration: 'underline' }}>
                    loan application
                  </Link>
                </Typography>
              </Typography>
              <Typography as="p" variant="subtitle2" mt={2}>
                9:00 AM
              </Typography>
            </TimelineContent>
          </TimelineItem>
          <TimelineItem>
            <TimelineSeparator>
              <TimelineDot>
                <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M6.5 7.5a5.5 5.5 0 1 1 11 0a5.5 5.5 0 0 1-11 0M3 19a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3H3z"></path>
                </svg>
              </TimelineDot>
            </TimelineSeparator>
            <TimelineContent>
              <Typography as="p" variant="body2">
                John doe{' '}
                <Typography as="span" variant="body1">
                  added{' '}
                  <Link href={'#'} style={{ textDecoration: 'underline' }}>
                    loan application
                  </Link>
                </Typography>
              </Typography>
              <Typography as="p" variant="subtitle2" mt={2}>
                9:00 AM
              </Typography>
            </TimelineContent>
          </TimelineItem>
        </Timeline>
      </Paper>
    </>
  );
};

export default Activity;
