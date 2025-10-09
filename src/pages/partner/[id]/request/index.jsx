// import RequestAcceptDetails from '@/views/pages/dashboard/partner/RequestAcceptDetails';
import { AclSubjectEnum } from '@/configs/acl';
import Details from '@/views/pages/dashboard/partner/Details';
import React from 'react';

function RequestDetails({ id }) {
  return <Details id={id} />;
}
RequestDetails.acl = { action: 'manage', subject: AclSubjectEnum.PARTNER_SHOW };
export default RequestDetails;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
