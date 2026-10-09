import { AclSubjectEnum } from '@/configs/acl';
import PartnerManagement from '@/views/pages/partnerManagement/PartnerManagement';
import React from 'react';

function Manage() {
  return <PartnerManagement />;
}

Manage.acl = { action: 'manage', subject: AclSubjectEnum.PARTNER_LIST };

export default Manage;
