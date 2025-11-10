import { AclSubjectEnum } from '@/configs/acl';
import ErrorBoundary from '@/services/ErrorBoundary';
import NewLeads from '@/views/pages/lead/NewLeads';

const Leads = () => {
  return (
    <>
      <ErrorBoundary>
        <NewLeads />
      </ErrorBoundary>
    </>
  );
};

Leads.acl = { action: 'manage', subject: AclSubjectEnum.LEADS };

export default Leads;
