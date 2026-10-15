import { EventTypeEnum, EventTypeName, LoanAppStagesEnum } from '@/utils/LoanAppEnums';
import AddressAdded from '@/views/components/activity/customer/AddressAdded';
import AddressDeleted from '@/views/components/activity/customer/AddressDeleted';
import AddressEdited from '@/views/components/activity/customer/AddressEdited';
import ContactAdded from '@/views/components/activity/customer/ContactAdded';
import ContactDeleted from '@/views/components/activity/customer/ContactDeleted';
import ContactEdited from '@/views/components/activity/customer/ContactEdited';
import Created from '@/views/components/activity/customer/Created';
import CreatedViaEP2 from '@/views/components/activity/customer/CreatedViaEP2';
import ProjectAdded from '@/views/components/activity/customer/ProjectAdded';
import ProjectDeleted from '@/views/components/activity/customer/ProjectDeleted';
import OnBoarding from '@/views/components/activity/onBoarding/OnBoarding';
import AcceptInvite from '@/views/components/activity/userModule/AcceptInvite';
import Login from '@/views/components/activity/userModule/Login';
import { Typography, Tooltip } from '@mui/material';
import moment from '@/utils/momentWithLocale';
import React from 'react';
import InitiatedEP2 from '@/views/components/activity/integration/InitiatedEP2';
import FailedEP2 from '@/views/components/activity/integration/FailedEP2';
import CreatedEP2 from '@/views/components/activity/integration/CreatedEP2';
import CreatedCP24 from '@/views/components/activity/integration/CreatedCP24';
import FailedCP24 from '@/views/components/activity/integration/FailedCP24';
import Translations from '@/layouts/components/Translations';
import CreatedViaBlauDirekt from '@/views/components/activity/customer/CreatedViaBlauDirekt';
import CreatedViaPC24 from '@/views/components/activity/customer/CreatedViaPC24';
import CustomerDeleted from '@/views/components/activity/customer/CustomerDeleted';
import OverEdited from '@/views/components/activity/customer/OverviewEdited';
import CreatedProHyp from '@/views/components/activity/integration/CreatedProHyp';
import FailedProHyp from '@/views/components/activity/integration/FailedProHyp';
import Link from 'next/link';

const ActivityTemplate = ({
  loggedInUser,
  eventType,
  modelType,
  metaData,
  moduleId,
  userId,
  userRoleId,
  createdAt,
  toolTipDate
}) => {
  let link = loggedInUser === userRoleId ? `/profile` : `/partner/${userRoleId}/details`;
  console.log("LIKNKKKKKKK",link)
  if (modelType === 'LOAN_APPLICATION') {
    if (eventType === EventTypeEnum.CREATED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.CREATED_LOAN_APPLICATION" />{' '}
              <Link className="activeLink" href={`/easybaufi/${moduleId}`}>
                #{metaData?.caseId}
              </Link>
              {metaData?.lead?._id ? (
                <>
                  <Translations text="ACTIVITY.VIA_LEAD" />{' '}
                  <Link className="activeLink" href={`/leads/${metaData?.lead?._id}`}>
                    #{metaData?.lead?.leadId}
                  </Link>
                </>
              ) : (
                ''
              )}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.EC_CREATED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {metaData?.lead?._id ? 'Lead ' : ''}
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.CREATED_EC_APPLICATION" />{' '}
              <Link className="activeLink" href={`/easykredit/${moduleId}`}>
                #{metaData?.caseId}
              </Link>
              {metaData?.lead?._id ? (
                <>
                  <Translations text="ACTIVITY.VIA_LEAD" />{' '}
                  <Link className="activeLink" href={`/leads/${metaData?.lead?._id}`}>
                    #{metaData?.lead?.leadId}
                  </Link>
                </>
              ) : (
                ''
              )}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.UPDATED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.UPDATED_LOAN_APPLICATION" />{' '}
              <Link className="activeLink" href={`/easybaufi/${moduleId}`}>
                #{metaData?.caseId}
              </Link>
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.DELETED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.DELETE_LOAN_APPLICATION" />
              <Link className="activeLink" href={`/easybaufi/${moduleId}`}>
                #{metaData?.caseId}
              </Link>
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.CREATED_FROM_EP2) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            {metaData?.firstName && (
              <Link
                className="activeLink"
                href={link}
                style={{ marginRight: '8px', textDecoration: 'underline' }}>
                {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
              </Link>
            )}

            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.IMPORTED_EP2" />{' '}
              <Link className="activeLink" href={`/easybaufi/${moduleId}`}>
                #{metaData?.caseId}
              </Link>
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.ARCHIVED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.ARCHIVE_APPLICATION" />{' '}
              <Link className="activeLink" href={`/easybaufi/${moduleId}`}>
                #{metaData?.caseId}
              </Link>
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.STATUS_CHANGED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            {metaData?.newStage ? (
              <Typography
                as="span"
                variant="label2"
                fontWeight={400}
                sx={{ display: 'inline !important' }}>
                <Translations text="ACTIVITY.STATUS_CHANGE" />{' '}
                <Link className="activeLink" href={`/easybaufi/${moduleId}`}>
                  #{metaData?.caseId}
                </Link>{' '}
                <Translations text="ACTIVITY.FROM" /> {LoanAppStagesEnum[metaData?.oldStage]}{' '}
                {' -> '}
                {LoanAppStagesEnum[metaData?.newStage]}
              </Typography>
            ) : (
              <Typography
                as="span"
                variant="label2"
                fontWeight={400}
                sx={{ display: 'inline !important' }}>
                <Translations text="ACTIVITY.STATUS_CHANGE" />{' '}
                <Link className="activeLink" href={`/easybaufi/${moduleId}`}>
                  #{metaData?.caseId}
                </Link>
              </Typography>
            )}
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.STATUS_CHANGED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.EXPORTED_LOAN_APP" />{' '}
              <Link className="activeLink" href={`/easybaufi/${moduleId}`}>
                #{metaData?.caseId}
              </Link>
              , caseId {metaData?.caseId}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.ADVISORY_CHANGED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.PASSED" />{' '}
              <Link className="activeLink" href={`/easybaufi/${moduleId}`}>
                #{metaData?.caseId}
              </Link>{' '}
              <Translations text="ACTIVITY.TO" /> <Translations text="ACTIVITY.OTHER_ADVISOR" />
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.EXPORTED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            {metaData?.firstName && (
              <Link
                className="activeLink"
                href={link}
                style={{ marginRight: '8px', textDecoration: 'underline' }}>
                {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
              </Link>
            )}

            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.EXPORTED_LOAN_APP_EP2" />{' '}
              <Link className="activeLink" href={`/easybaufi/${moduleId}`}>
                #{metaData?.caseId}
              </Link>
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.IMPORT_FROM_EP2_FAILED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            {metaData?.firstName && (
              <Link
                className="activeLink"
                href={link}
                style={{ marginRight: '8px', textDecoration: 'underline' }}>
                {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
              </Link>
            )}

            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.IMPORTED_EP2_FAILED" />{' '}
              {metaData?.EP2CaesId ? `#${metaData?.EP2CaesId}` : ''}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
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
    if (eventType === EventTypeEnum.INVITE_DELETE) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.PARTNER_INVITE_DELTED" />(
              <Typography as="span" color={'primary'}>
                {metaData?.invitedUser}
              </Typography>
              ).
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.PARTNER_INVITE) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.SEND_INVITE" />(
              <Typography as="span" color={'primary'}>
                {metaData?.invitedUser}
              </Typography>
              ).
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.RESEND_INVITE) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.RE_SEND" />(
              <Typography as="span" color={'primary'}>
                {metaData?.invitedUser}
              </Typography>
              ).
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else {
      return <></>;
    }
  }

  if (modelType === 'PARTNER') {
    if (eventType === EventTypeEnum.PARTNER_APPROVED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.APPROVED_PARTNER" />{' '}
              {metaData?.name && (
                <Link className="activeLink" href={`/partner/${moduleId}/details`}>
                  <Typography as="span" color={'primary'}>
                    {metaData?.name}
                  </Typography>
                </Link>
              )}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.PARTNER_REVISION) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.SENDS_PARTNER" />{' '}
              {metaData?.name && (
                <Link className="activeLink" href={`/partner/${moduleId}/details`}>
                  <Typography as="span" color={'primary'}>
                    {metaData?.name}
                  </Typography>
                </Link>
              )}{' '}
              <Translations text="ACTIVITY.FOR_REVISION" />
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.PARTNER_DECLINED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.DECLINED_PARTNER" />{' '}
              {metaData?.name && (
                <Link className="activeLink" href={`/partner/${moduleId}/details`}>
                  <Typography as="span" color={'primary'}>
                    {metaData?.name}
                  </Typography>
                </Link>
              )}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.PARTNER_ARCHIVED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.ARCHIVED_PARTNER" />{' '}
              {metaData?.name && (
                <Typography as="span" color={'primary'}>
                  {metaData?.name}
                </Typography>
              )}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    } else if (eventType === EventTypeEnum.PARTNER_INVITE_RECOMMENDED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.RECOMMENDED_INVITE" />(
              <Typography as="span" color={'primary'}>
                {metaData?.invitedPartner}
              </Typography>
              ).
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
  }
  if (modelType === 'USER') {
    if (eventType === EventTypeEnum.LOGIN) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Login
            partnerLink={link}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.ACCEPT_INVITE) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <AcceptInvite
            partnerLink={''}
            name={`${metaData?.invited ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            invitedBy={metaData?.invitedBy}
          />
        </>
      );
    }
  }
  if (modelType === 'ONBOARDING') {
    if (eventType === EventTypeEnum.ONBOARDING) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <OnBoarding
            partnerLink={null}
            name={`${metaData?.name ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.ONBORDING_COMPLETED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <OnBoarding
            partnerLink={null}
            name={`${metaData?.name ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
  }

  if (modelType === 'CUSTOMER') {
    if (eventType === EventTypeEnum.CUSTOMER_CREATED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Created
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.CUSTOMER_CREATED_EP2) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <CreatedViaEP2
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.CUSTOMER_CREATED_BD) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <CreatedViaBlauDirekt
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.CUSTOMER_CREATED_PC24) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <CreatedViaPC24
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.CUSTOMER_ADDRESS_ADDED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <AddressAdded
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.CUSTOMER_EDITED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <OverEdited
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.CUSTOMER_ADDRESS_EDITED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <AddressEdited
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.CUSTOMER_ADDRESS_DELETED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <AddressDeleted
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.CUSTOMER_CONTACT_ADDED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <ContactAdded
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.CUSTOMER_CONTACT_EDITED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <ContactEdited
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.CUSTOMER_CONTACT_DELETED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <ContactDeleted
            customerLink={`/customers/${moduleId}/overview`}
            partnerLink={link}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.CUSTOMER_PROJECT_ADDED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <ProjectAdded
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }

    if (eventType === EventTypeEnum.CUSTOMER_PROJECT_DELETED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <ProjectDeleted
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.DELETED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <CustomerDeleted
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
  }

  if (modelType === 'INETEGRATION') {
    if (eventType === EventTypeEnum.INTEGRATION_INITIATED_EP2) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <InitiatedEP2
            partnerLink={link}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            integrationName={`${metaData?.integrationName}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.INTEGRATION_ADDED_EP2) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <CreatedEP2
            partnerLink={link}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            integrationName={`${metaData?.integrationName}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.INTEGRATION_FAILED_EP2) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <FailedEP2
            partnerLink={link}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            integrationName={`${metaData?.integrationName}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.INTEGRATION_ADDED_PC24) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <CreatedCP24
            partnerLink={link}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            integrationName={`${metaData?.integrationName}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.INTEGRATION_FAILED_PC24) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <FailedCP24
            partnerLink={link}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            integrationName={`${metaData?.integrationName}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.INTEGRATION_ADDED_PROHYP) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <CreatedProHyp
            partnerLink={`/partner/${userRoleId}/details`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            integrationName={`${metaData?.integrationName}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
          />
        </>
      );
    }
    if (eventType === EventTypeEnum.INTEGRATION_FAILED_PROHYP) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <FailedProHyp
            partnerLink={`/partner/${userRoleId}/details`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            integrationName={`${metaData?.integrationName}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
          />
        </>
      );
    }
  }

  if (modelType === 'EASY_DOCS') {
    if (eventType === EventTypeEnum.SLOT_ADDED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.SLOT_ADDED" />{' '}
              {metaData?.documentName && (
                <Typography as="span" fontSize={'12px'}>
                  ({metaData?.documentName})
                </Typography>
              )}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
    if (eventType === EventTypeEnum.ZIP_DOWNLOAD_START) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.ZIP_DOWNLOAD_START" />{' '}
              {/* {metaData?.documentName && (
                <Typography as="span" fontSize={'12px'}>
                  ({metaData?.documentName})
                </Typography>
              )} */}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
    if (eventType === EventTypeEnum.ZIP_DOWNLOAD_FAILED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.ZIP_DOWNLOAD_FAILED" />{' '}
              {/* {metaData?.documentName && (
                <Typography as="span" fontSize={'12px'}>
                  ({metaData?.documentName})
                </Typography>
              )} */}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
    if (eventType === EventTypeEnum.ZIP_DOWNLOAD_SUCCESS) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.ZIP_DOWNLOAD_SUCCESS" />{' '}
              {/* {metaData?.documentName && (
                <Typography as="span" fontSize={'12px'}>
                  ({metaData?.documentName})
                </Typography>
              )} */}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
    if (eventType === EventTypeEnum.DOWNLOAD_DOCUMENT_STATRED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.DOCUMENT_DOWNLOAD_STARTED" />{' '}
              {/* {metaData?.documentName && (
                <Typography as="span" fontSize={'12px'}>
                  ({metaData?.documentName})
                </Typography>
              )} */}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
    if (eventType === EventTypeEnum.DOWNLOAD_DOCUMENT_FAILED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.DOCUMENT_DOWNLOAD_FAILED" />{' '}
              {/* {metaData?.documentName && (
                <Typography as="span" fontSize={'12px'}>
                  ({metaData?.documentName})
                </Typography>
              )} */}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }

    if (eventType === EventTypeEnum.DOWNLOAD_DOCUMENT_SUCCESS) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.DOCUMENT_DOWNLOAD_SUCCESS" />{' '}
              {/* {metaData?.documentName && (
                <Typography as="span" fontSize={'12px'}>
                  ({metaData?.documentName})
                </Typography>
              )} */}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
    if (eventType === EventTypeEnum.DOCUMENT_UPLOAD_SLOT_FAILED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.DOCUMENT_DOWNLOAD_SUCCESS" />{' '}
              {/* {metaData?.documentName && (
                <Typography as="span" fontSize={'12px'}>
                  ({metaData?.documentName})
                </Typography>
              )} */}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
  }
  if (modelType === 'WEBHOOK') {
    if (eventType === EventTypeEnum.WEBHOOK_ADDED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.WEBHOOK_CREATED" />{' '}
              {metaData?.webhook?.name && (
                <Typography as="span" color={'primary'}>
                  {metaData?.webhook?.name}{' '}
                  <Typography as="span" fontSize={'11px'} sx={{ wordBreak: 'break-all' }}>
                    ({metaData?.webhook?.url})
                  </Typography>
                </Typography>
              )}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
    if (eventType === EventTypeEnum.WEBHOOK_ADDED_FAILED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.WEBHOOK_CREATED_FAILED" />{' '}
              {metaData?.webhook?.name && (
                <Typography as="span" color={'primary'}>
                  {metaData?.webhook?.name}{' '}
                  <Typography as="span" fontSize={'11px'} sx={{ wordBreak: 'break-all' }}>
                    ({metaData?.webhook?.url})
                  </Typography>
                </Typography>
              )}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
    if (eventType === EventTypeEnum.WEBHOOK_DELETED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.WEBHOOK_DELETED" />{' '}
              {metaData?.webhook?.name && (
                <Typography as="span" color={'primary'}>
                  {metaData?.webhook?.name}{' '}
                  <Typography as="span" fontSize={'11px'} sx={{ wordBreak: 'break-all' }}>
                    ({metaData?.webhook?.url})
                  </Typography>
                </Typography>
              )}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
    if (eventType === EventTypeEnum.WEBHOOK_DELETED_FAILED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.WEBHOOK_DELETED_FAILED" />{' '}
              {metaData?.webhook?.name && (
                <Typography as="span" color={'primary'}>
                  {metaData?.webhook?.name}{' '}
                  <Typography as="span" fontSize={'11px'} sx={{ wordBreak: 'break-all' }}>
                    ({metaData?.webhook?.url})
                  </Typography>
                </Typography>
              )}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
  }

  if (modelType === 'LEAD') {
    if (eventType === EventTypeEnum.LEAD_CREATED) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Typography as="p" variant="label1">
            <Link
              className="activeLink"
              href={link}
              style={{ marginRight: '8px', textDecoration: 'underline' }}>
              {metaData?.firstName ?? ''} {metaData?.lastName ?? ''}{' '}
              {!metaData?.firstName && (metaData?.name || '')}
            </Link>
            <Typography
              as="span"
              variant="label2"
              fontWeight={400}
              sx={{ display: 'inline !important' }}>
              <Translations text="ACTIVITY.LEADE_GENERATED" />{' '}
              {metaData?.leadType && (
                <Typography as="span" variant="label2" sx={{ display: 'inline !important' }}>
                  {metaData?.leadType}{' '}
                  <Link className="activeLink" href={`/leads/${metaData?._id}`}>
                    <Typography as="span" variant="label2" color={'primary'}>
                      #{metaData?.leadId}
                    </Typography>
                  </Link>
                </Typography>
              )}
            </Typography>
          </Typography>
          <Tooltip placement="top" title={toolTipDate}>
            <Typography as="p" variant="subtitle2" mt={2} sx={{ width: 'fit-content' }}>
              {createdAt}
            </Typography>
          </Tooltip>
        </>
      );
    }
    if (eventType === EventTypeEnum.CONVERTED_CUSTOMER) {
      return (
        <>
          <Typography as="p" variant="h6" mb={2}>
            {EventTypeName[eventType]}
          </Typography>
          <Created
            partnerLink={link}
            customerLink={`/customers/${moduleId}/overview`}
            name={`${metaData?.firstName ?? ''} ${metaData?.lastName ?? ''}`}
            createdAt={createdAt}
            toolTipDate={toolTipDate}
            metaData={metaData}
          />
        </>
      );
    }
  }

  return null;

  return (
    <>
      <Typography as="p" variant="label1">
        <Link
          className="activeLink"
          href={link}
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
