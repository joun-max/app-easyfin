import { AclSubjectEnum } from '@/configs/acl';
import List from '@/views/pages/dashboard/partner/invites/List';
import React from 'react';

function Invites() {
  return <List />;
}

Invites.acl = { action: 'manage', subject: AclSubjectEnum.PARTNER_INVITE };
export default Invites;
