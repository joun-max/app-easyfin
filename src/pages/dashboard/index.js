import ErrorBoundary from '@/services/ErrorBoundary';
import { UserRoleEnum } from '@/utils/LoanAppEnums';
import ManagementDashboard from './ManagementDashboard';
import MaklerDashboard from './MaklerDashboard';
import { AclSubjectEnum } from '@/configs/acl';
import TipgiverDashboard from './TipgiverDashboard';

const Dashboard = ({ role }) => {
  if (!role) {
    return (
      <ErrorBoundary>
        {console.log('DDDASSSSSSHHHBBBBBBOOOOOAAAAAAARRRRRDDDDDDDD')}
        <Error statusCode={403} title="Forbidden" />
      </ErrorBoundary>
    );
  }

  if (role === UserRoleEnum.OWNER) {
    return (
      <ErrorBoundary>
        <MaklerDashboard role={role} />
      </ErrorBoundary>
    );
  }
  if (role === UserRoleEnum.MANAGEMENT) {
    return (
      <ErrorBoundary>
        <ManagementDashboard />
      </ErrorBoundary>
    );
  }
  if (role === UserRoleEnum.TIPGIVER) {
    return (
      <ErrorBoundary>
        <TipgiverDashboard />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <MaklerDashboard />
    </ErrorBoundary>
  );
};

export default Dashboard;

Dashboard.acl = { action: 'manage', subject: AclSubjectEnum.DASHBOARD };
