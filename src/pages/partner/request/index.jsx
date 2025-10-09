import { AclSubjectEnum } from '@/configs/acl';
import List from '@/views/pages/dashboard/partner/request/List';
import React from 'react';

function Requested() {
  return <List />;
}

Requested.acl = { action: 'manage', subject: AclSubjectEnum.PARTNER_REQUEST };

export default Requested;
