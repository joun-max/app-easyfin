import { Typography, Link } from '@mui/material';
import moment from 'moment';
import React from 'react';

const ActivityTemplate = ({ eventType, modelType, metaData, moduleId, userId, createdAt }) => {
  console.log(eventType);
  if (modelType === 'LOAN_APPLICATION') {
    if (eventType === 'CREATED') {
      return (
        <>
          <Typography as="p" variant="body2">
            <Link
              href="/partner/chw7itgfw746w764rywu/show"
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              created loan application{' '}
              <Link href={`/partner/loan-application/${moduleId}`}>#{moduleId}</Link>
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'UPDATED') {
      return (
        <>
          <Typography as="p" variant="body2">
            <Link
              href="/partner/chw7itgfw746w764rywu/show"
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              updated loan application{' '}
              <Link href={`/partner/loan-application/${moduleId}`}>#{moduleId}</Link>
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'DELETED') {
      return (
        <>
          <Typography as="p" variant="body2">
            <Link
              href="/partner/chw7itgfw746w764rywu/show"
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              deleted loan application{' '}
              <Link href={`/partner/loan-application/${moduleId}`}>#{moduleId}</Link>
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'CREATED_FROM_EP2') {
      return (
        <>
          <Typography as="p" variant="body2">
            <Link
              href="/partner/chw7itgfw746w764rywu/show"
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              imported loan application from europace2{' '}
              <Link href={`/partner/loan-application/${moduleId}`}>#{moduleId}</Link>
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'ARCHIVED') {
    } else if (eventType === 'STATUS_CHANGED') {
    } else if (eventType === 'EXPORTED') {
      return (
        <>
          <Typography as="p" variant="body2">
            <Link
              href="/partner/chw7itgfw746w764rywu/show"
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              exported loan application{' '}
              <Link href={`/partner/loan-application/${moduleId}`}>#{moduleId}</Link>, caseId{' '}
              {metaData?.caseId}
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
          
        </>
      );
    } else if (eventType === 'ADVISORY_CHANGED') {
    } else {
      return (
        <>
          <Typography as="p" variant="body2">
            <Link
              href="/partner/chw7itgfw746w764rywu/show"
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.user?.name ?? 'John doe'}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              Performed ${eventType} on ${modelType} with metadata ${JSON.stringify(metaData)}
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            9:00 AM
          </Typography>
        </>
      );
    }
    return <></>;
  }
  if (modelType === 'User') {
    return <></>;
  }

  if (modelType === 'UserProfile') {
    return <></>;
  }

  return (
    <>
      <Typography as="p" variant="body2">
        <Link
          href="/partner/chw7itgfw746w764rywu/show"
          style={{ marginRight: '8px', textDecoration: 'underline' }}>
          {metaData?.user?.name ?? 'John doe'}
        </Link>
        <Typography
          as="span"
          variant="label2"
          fontWeight={400}
          sx={{ display: 'inline !important' }}>
          Performed ${eventType} on ${modelType} with metadata ${JSON.stringify(metaData)}
        </Typography>
      </Typography>
      <Typography as="p" variant="subtitle2" mt={2}>
        9:00 AM
      </Typography>
    </>
  );
};

export default ActivityTemplate;
