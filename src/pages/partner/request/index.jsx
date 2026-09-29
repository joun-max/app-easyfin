import { AclSubjectEnum } from '@/configs/acl';
import RequestList from '@/views/pages/dashboard/partner/request/RequestList';
import React from 'react';

function Requested() {
  return <RequestList />;
}

Requested.acl = { action: 'manage', subject: AclSubjectEnum.PARTNER_REQUEST };

export default Requested;
