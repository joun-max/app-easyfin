import React from 'react';
import { blauDirektAccountList, BlauDirektExport } from '@/services/api/private/Intigrations';

function BlaudirektExport({ customerId }) {
  const [loading, setLoading] = useState(true);
  const [intigrationAccounts, setIntigrationAccounts] = useState([]);

  const getAccounts = async () => {
    try {
      setLoading(true);
      let resa = await blauDirektAccountList();
      if (resa && resa.success) {
        setIntigrationAccounts(resa.data?.integrations || []);
      } else {
        toast.error('Failed to fetch accounts');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch accounts');
    } finally {
      setLoading(false);
    }
  };
  const exportCustomer = async () => {
    try {
      setLoading(true);
      let res = await BlauDirektExport(props.id);
      if (res && res.success) {
        toast.success('Successfully exported the customer data');
      } else {
        if (res && res.data?.error) {
          if (Array.isArray(res?.data?.error?.message)) {
            toast.error(res?.data?.error?.message.join(', '));
          } else {
            toast.error(res?.data?.error?.message);
          }
        } else {
          toast.error('Failed to export data');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  return <div>BlaudirektExport</div>;
}

export default BlaudirektExport;
