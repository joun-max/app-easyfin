import { AclSubjectEnum } from '@/configs/acl';
import ManagementWebhook from '@/views/pages/profile/partnerDetails/ManagementWebhook';
import React from 'react';

function Webhook() {
  return (
    <>
      <ManagementWebhook />
    </>
  );
}

Webhook.acl = { action: 'manage', subject: AclSubjectEnum.WEBHOOK };

export default Webhook;
