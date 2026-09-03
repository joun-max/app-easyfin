import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';
import { Typography } from '@mui/material';
import moment from '@/utils/momentWithLocale';
import Translations from '@/layouts/components/Translations';

const DateTimelineTooltip = ({ createdAt, updatedAt }) => {
  return (
    <Timeline
      sx={{
        m: 0,
        p: 0.5,
        minWidth: 260,

        '& .MuiTimelineItem-root': {
          minHeight: 48
        },

        '& .MuiTimelineItem-root:before': {
          display: 'none'
        },

        '& .MuiTimelineDot-root': {
          m: '8px 0'
        },

        '& .MuiTimelineContent-root': {
          py: 0,
          px: 1.5
        }
      }}>
      <TimelineItem>
        <TimelineSeparator>
          <TimelineDot color="success" />

          {updatedAt && <TimelineConnector />}
        </TimelineSeparator>

        <TimelineContent>
          <Typography variant="caption" fontWeight={600}>
            <Translations text="TICKET.CREATEDAT" />
          </Typography>

          <Typography variant="caption" display="block" sx={{ opacity: 0.75 }}>
            {moment(createdAt).format('LLLL')}
          </Typography>
        </TimelineContent>
      </TimelineItem>

      {updatedAt && (
        <TimelineItem>
          <TimelineSeparator>
            <TimelineDot color="primary" />
          </TimelineSeparator>

          <TimelineContent>
            <Typography variant="caption" fontWeight={600}>
              <Translations text="TICKET.UPDATED" />
            </Typography>

            <Typography variant="caption" display="block" sx={{ opacity: 0.75 }}>
              {moment(updatedAt).format('LLLL')}
            </Typography>
          </TimelineContent>
        </TimelineItem>
      )}
    </Timeline>
  );
};

export default DateTimelineTooltip;
