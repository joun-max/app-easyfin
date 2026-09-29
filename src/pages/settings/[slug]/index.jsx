import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import { UserRoleEnum } from '@/utils/userRoleEnum';

import Intigrations from '@/views/pages/settings/Intigrations';
import Page from '@/views/pages/activity/Page';
import CompanySettings from '@/views/pages/settings/CompanySettings';
import SmtpSettings from '@/views/pages/settings/SmtpSettings';
import Widget from '@/views/pages/profile/Widget';
import CompanyTree from '@/views/pages/settings/CompanyTree';
import Europace from './europace';
import {
  EurospaceIntigrationLists,
  PC24IntigrationLists,
  ProhypIntigrationLists
} from '@/services/api/private/Intigrations';
import React from 'react';

export default function SettingsSlug() {
  const router = useRouter();
  const { slug } = router.query;
  const { user } = useAuth();
  const fullPath = router.asPath;
  if (!slug) return null;

  if (fullPath.includes('/settings/integrations/europace')) {
    return <Europace />;
  }
  const [loadingI, setLoadingI] = React.useState({ europace: true, pc24: true });
  const [integrations, setIntegration] = React.useState({
    europace: 0,
    pc24: 0
  });

  React.useEffect(() => {
    getEuropaceAccountList();
    getPC24AccountList();
    getProHypAccountList();
  }, []);

  const getEuropaceAccountList = () => {
    EurospaceIntigrationLists()
      .then((res) => {
        if (res?.success) {
          let list = res.data?.integrations;
          setIntegration((prev) => ({
            ...prev,
            europace: list?.length || 0
          }));
        }
        setLoadingI((prev) => ({ ...prev, europace: false }));
      })
      .catch(() => {
        setLoadingI((prev) => ({ ...prev, europace: false }));
      });
  };
  const getProHypAccountList = () => {
    ProhypIntigrationLists()
      .then((res) => {
        if (res?.success) {
          let list = res.data?.integrations;
          setIntegration((prev) => ({
            ...prev,
            prohyp: list?.length || 0
          }));
        }
        setLoadingI((prev) => ({ ...prev, prohyp: false }));
      })
      .catch(() => {
        setLoadingI((prev) => ({ ...prev, prohyp: false }));
      });
  };

  const getPC24AccountList = () => {
    PC24IntigrationLists()
      .then((res) => {
        if (res?.success) {
          let list = res.data?.integrations;
          setIntegration((prev) => ({
            ...prev,
            pc24: list?.length || 0
          }));
        }
        setLoadingI((prev) => ({ ...prev, pc24: false }));
      })
      .catch(() => {
        setLoadingI((prev) => ({ ...prev, pc24: false }));
      });
  };

  if (!slug) return null;

  switch (slug) {
    case 'integrations':
      return <Intigrations loading={loadingI} integrations={integrations} />;

    case 'activity':
      return <Page refresh={true} />;

    case 'company':
      return <CompanySettings />;

    case 'smtp':
      return <SmtpSettings />;

    case 'widgets':
      if (!user) return null;

      if (user.role !== UserRoleEnum.MAKLER) {
        return <div>Unauthorized</div>;
      }

      return <Widget />;

    case 'company-tree':
      if (!user) return null;

      // if (user.role !== UserRoleEnum.OWNER) {
      //   return <div>Unauthorized</div>;
      // }

      return <CompanyTree />;

    default:
      return <div>Page not found</div>;
  }
}
