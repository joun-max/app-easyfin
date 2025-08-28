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

export default Leads;
