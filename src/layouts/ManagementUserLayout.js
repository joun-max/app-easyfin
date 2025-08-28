// ** Hook Import
import { useSettings } from 'src/@core/hooks/useSettings';
import ManagementLayout from '@/@core/layouts/ManagementLayout';

const ManagementUserLayout = ({ children, contentHeightFixed }) => {
  // ** Hooks
  const { settings, saveSettings } = useSettings();

  return (
    <ManagementLayout settings={settings} saveSettings={saveSettings}>
      {children}
    </ManagementLayout>
  );
};

export default ManagementUserLayout;
