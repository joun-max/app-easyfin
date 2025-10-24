import { AclSubjectEnum } from '@/configs/acl';
import ErrorBoundary from '@/services/ErrorBoundary';
import { UserRoleEnum } from '@/utils/LoanAppEnums';
import ClearanceList from '@/views/pages/dashboard/management/ClearanceList';
import React from 'react';

const List = ({ role }) => {
  if (!role && role !== UserRoleEnum.MANAGEMENT) {
    return (
      <ErrorBoundary>
        <Error statusCode={403} title="Forbidden" />
      </ErrorBoundary>
    );
  }

  return (
    <>
      <ClearanceList />
    </>
  );
};

List.acl = { action: 'manage', subject: AclSubjectEnum.CLEARANCE };

export default List;
