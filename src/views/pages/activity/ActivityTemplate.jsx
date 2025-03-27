import { Typography, Link } from '@mui/material';
import moment from 'moment';
import React from 'react';

const ActivityTemplate = ({ eventType, modelType, metaData, moduleId, userId, createdAt }) => {
  console.log(metaData);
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
              <Link href={`/partner/loan-application/${moduleId}`}>#{metaData?.caseId}</Link>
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
              <Link href={`/partner/loan-application/${moduleId}`}>#{metaData?.caseId}</Link>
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
              <Link href={`/partner/loan-application/${moduleId}`}>#{metaData?.caseId}</Link>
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
              <Link href={`/partner/loan-application/${moduleId}`}>#{metaData?.caseId}</Link>
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'ARCHIVED') {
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
              archived loan application{' '}
              <Link href={`/partner/loan-application/${moduleId}`}>#{metaData?.caseId}</Link>
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'STATUS_CHANGED') {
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
              changed loan application status of{' '}
              <Link href={`/partner/loan-application/${moduleId}`}>#{metaData?.caseId}</Link>
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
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
              <Link href={`/partner/loan-application/${moduleId}`}>#{metaData?.caseId}</Link>,
              caseId {metaData?.caseId}
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'ADVISORY_CHANGED') {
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
              passed loan application{' '}
              <Link href={`/partner/loan-application/${moduleId}`}>#{metaData?.caseId}</Link> to
              other advisor
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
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
  if (modelType === 'COMPANY_USER_INVITES') {
    if (eventType === 'INVITE_DELETE') {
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
              deleted invite of partner(
              <Typography as="span" color={'primary'}>
                {metaData?.invitedUser}
              </Typography>
              ).
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'PARTNER_INVITE') {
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
              sended invite to add partner(
              <Typography as="span" color={'primary'}>
                {metaData?.invitedUser}
              </Typography>
              ).
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'RESEND_INVITE') {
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
              re-sended invite to add partner(
              <Typography as="span" color={'primary'}>
                {metaData?.invitedUser}
              </Typography>
              ).
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else {
      return <></>;
    }
  }

  if (modelType === 'PARTNER') {
    if (eventType === 'PARTNER_APPROVED') {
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
              approved partner{' '}
              {metaData?.name && (
                <Link href={`/partner/${moduleId}/show`}>
                  <Typography as="span" color={'primary'}>
                    {metaData?.name}
                  </Typography>
                </Link>
              )}
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'PARTNER_REVISION') {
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
              sends partner{' '}
              {metaData?.name && (
                <Link href={`/partner/${moduleId}/show`}>
                  <Typography as="span" color={'primary'}>
                    {metaData?.name}
                  </Typography>
                </Link>
              )}{' '}
              for revision on its onboarding.
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'PARTNER_DECLINED') {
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
              approved partner{' '}
              {metaData?.name && (
                <Link href={`/partner/${moduleId}/show`}>
                  <Typography as="span" color={'primary'}>
                    {metaData?.name}
                  </Typography>
                </Link>
              )}
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'PARTNER_ARCHIVED') {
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
              archived partner{' '}
              {metaData?.name && (
                <Typography as="span" color={'primary'}>
                  {metaData?.name}
                </Typography>
              )}
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    } else if (eventType === 'PARTNER_INVITE_RECOMMENDED') {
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
              sended recommended invite to add partner(
              <Typography as="span" color={'primary'}>
                {metaData?.invitedPartner}
              </Typography>
              ).
            </Typography>
          </Typography>
          <Typography as="p" variant="subtitle2" mt={2}>
            {createdAt}
          </Typography>
        </>
      );
    }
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
