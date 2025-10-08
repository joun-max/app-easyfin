import { AclSubjectEnum } from '@/configs/acl';
import AllPartners from '@/views/pages/dashboard/partner/AllPartner';
import React from 'react';

function PartnersList() {
  return <AllPartners />;
}
PartnersList.acl = { action: 'manage', subject: AclSubjectEnum.PARTNER_LIST };

export default PartnersList;
