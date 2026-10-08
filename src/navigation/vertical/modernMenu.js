import { AclSubjectEnum } from '@/configs/acl';

import { UserRoleEnum } from '@/utils/userRoleEnum';

const menu = () => {
  return [
    {
      label: 'MENU.HOME',
      path: '/dashboard',
      subTitle: '',
      active: true,
      icon: 'dashboard',
      subject: AclSubjectEnum.DASHBOARD,
      view: 'ALL'
    },
    {
      sectionTitle: 'Finanzierung'
    },
    {
      label: 'MENU.LOAN_APPLICATION',
      subTitle: 'MENU.LOAN_APP_SUB',
      path: '/easybaufi',
      active: true,
      icon: 'easyBaufi',
      view: 'ALL',
      subject: AclSubjectEnum.LOAN_APPLICATIONS
    },
    {
      label: 'MENU.PERSONAL_LOAN',
      subTitle: 'MENU.PERSONAL_LOAN_SUB',
      path: '/easykredit',
      active: true,
      icon: 'easyKredit',
      view: 'ALL',
      subject: AclSubjectEnum.LOAN_APPLICATIONS
    },

    {
      sectionTitle: 'Werkzeuge'
    },

    {
      label: 'EasyDocs',
      subTitle: 'MENU.EASY_DOCS_SUB',
      path: '/easydocs',
      active: true,
      icon: 'easydocs',
      view: 'ALL',
      subject: AclSubjectEnum.LOAN_APPLICATIONS
    },
    {
      sectionTitle: 'Beziehungen'
    },
    // {
    //   label: 'MENU.INVITES',
    //   subTitle: '',
    //   path: '/partner/invites',
    //   active: true,
    //   icon: 'customer',
    //   subject: AclSubjectEnum.PARTNER_INVITE
    // },
    {
      label: 'MENU.PARTNER',
      subTitle: 'MENU.PARTNER_SUB',
      path: '/partner/manage',
      active: true,
      icon: 'partner',
      subject: AclSubjectEnum.PARTNER_LIST
    },
    // {
    //   label: 'MENU.REQUEST_LIST',
    //   subTitle: '',
    //   path: '/partner/request',
    //   active: true,
    //   icon: 'customer',
    //   subject: AclSubjectEnum.PARTNER_LIST
    // },
    {
      label: 'MENU.CUSTOMERS',
      subTitle: 'MENU.CUSTOMERS_SUB',
      path: '/customers',
      active: true,
      icon: 'customer',
      subject: AclSubjectEnum.CUSTOMERS
    },
    {
      label: 'MENU.LEADS',
      subTitle: '',
      path: '/leads',
      active: true,
      icon: 'leads'
    },
    {
      sectionTitle: 'Einstellungen'
    },

    {
      label: 'Integrations',
      subTitle: '',
      path: '/settings/integrations',
      active: true,
      icon: 'integration',
      subject: AclSubjectEnum.SETTINGS
    },
    {
      label: 'Europace',
      subTitle: '',
      path: '/settings/integrations/europace',
      active: true,
      icon: 'settings',
      subject: AclSubjectEnum.SETTINGS
    },
    {
      label: 'Activity',
      subTitle: '',
      path: '/settings/activity',
      active: true,
      icon: 'activity',
      subject: AclSubjectEnum.SETTINGS
    },
    {
      label: 'Company',
      subTitle: '',
      path: '/settings/company',
      active: true,
      icon: 'settings',
      subject: AclSubjectEnum.SETTINGS
    },
    {
      label: 'Mail-templates',
      subTitle: '',
      path: '/settings/company/mail-templates',
      active: true,
      icon: 'mailTemplates',
      subject: AclSubjectEnum.SETTINGS,
      action: (user) => user?.role === UserRoleEnum.OWNER
    },
    {
      label: 'Email inbox',
      subTitle: '',
      path: '/settings/smtp',
      active: true,
      icon: 'settings',
      subject: AclSubjectEnum.SETTINGS
    },
    {
      label: 'Widgets',
      subTitle: '',
      path: '/settings/widgets',
      active: true,
      icon: 'settings',
      subject: AclSubjectEnum.SETTINGS,
      action: (user) => user?.role === UserRoleEnum.MAKLER
    },
    {
      label: 'Company Tree',
      subTitle: '',
      path: '/settings/company-tree',
      active: true,
      icon: 'companyTree',
      subject: AclSubjectEnum.SETTINGS
      // action: (user) => user?.role === UserRoleEnum.OWNER
    }
  ].filter(Boolean);
};
export default menu;
