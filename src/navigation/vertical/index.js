import { AclSubjectEnum } from '@/configs/acl';
import { subject } from '@casl/ability';
import { sub } from 'date-fns';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import { useAuth } from '@/hooks/useAuth';
const navigation = () => {
  const { user } = useAuth();
  return [
    {
      title: 'MENU.HOME',
      path: '/dashboard',
      icon: 'ic:round-dashboard',
      // action: 'read',
      subject: AclSubjectEnum.DASHBOARD,
      view: 'ALL'
    },
    {
      title: 'MENU.LOAN_APPLICATION',
      path: '/easybaufi',
      icon: 'ep:list',
      view: 'ALL',
      subject: AclSubjectEnum.LOAN_APPLICATIONS
    },
    {
      title: 'MENU.PERSONAL_LOAN',
      path: '/easykredit',
      icon: 'streamline-freehand:money-bag-euro',
      view: 'ALL',
      subject: AclSubjectEnum.LOAN_APPLICATIONS
    },
    {
      title: 'Easydocs',
      path: '/easydocs',
      icon: 'material-symbols:docs',
      view: 'ALL',
      subject: AclSubjectEnum.LOAN_APPLICATIONS
    },
    {
      
      title: 'MENU.PARTNER',
      path: '/partner',
      icon: 'fa6-solid:handshake',
      badgeColor: 'primary',
      view: 'All',
      children: [
        {
          title: 'MENU.INVITES',
          path: '/partner/invites',
          subject: AclSubjectEnum.PARTNER_INVITE
        },
        {
          title: 'MENU.ACTIVE_LIST',
          path: '/partner/list',
          subject: AclSubjectEnum.PARTNER_LIST
        },
        {
          title: 'MENU.REQUEST_LIST',
          path: '/partner/request',
          subject: AclSubjectEnum.PARTNER_REQUEST
        }
      ]
    },
    {
      title: 'MENU.CUSTOMERS',
      path: '/customers',
      icon: 'fa6-solid:users',
      view: 'ALL',
      subject: AclSubjectEnum.CUSTOMERS
    },
    // {
    //   title: 'MENU.BANKS',
    //   path: '/intermediaries',
    //   icon: 'heroicons:building-office-2-solid',
    //   view: 'ALL',
    //   subject: AclSubjectEnum.BANKS,
    //   children: [
    //     {
    //       title: 'MENU.BANKS_MENU.BANKS',
    //       path: '/bank',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.BANKS_MENU.INTERMEDITARY',
    //       path: '/bank/building-society',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.BANKS_MENU.COMPANIES',
    //       path: '/bank/insurance',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.BANKS_MENU.INVESTMENT',
    //       path: '/bank/investment-company',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.BANKS_MENU.OTHER',
    //       path: '/bank/other-lenders',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     }
    //   ]
    // },
    // {
    //   title: 'MENU.REPORTS',
    //   path: '/reports',
    //   icon: 'ri:pie-chart-fill',
    //   view: 'ALL',
    //   children: [
    //     {
    //       title: 'MENU.REPORTS_MENU.PRODUCTIVITY',
    //       path: '/reports/productivity',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.REPORTS_MENU.COMMISSION',
    //       path: '/reports/commissions',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.REPORTS_MENU.PROLONGATION',
    //       path: '/reports/prolongation',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.REPORTS_MENU.PAYOUT',
    //       path: '/reports/disbursements',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.REPORTS_MENU.RANKING',
    //       path: '/reports/ranking',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.REPORTS_MENU.PLAN',
    //       path: '/reports/purposes',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.REPORTS_MENU.SALES_SIMPLE',
    //       path: '/reports/sales',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.REPORTS_MENU.TURNOVER_COMPANY',
    //       path: '/reports/profit',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.REPORTS_MENU.TURNOVER_BANK',
    //       path: '/reports/sales/banking',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.REPORTS_MENU.SALES_CROSSTAB',
    //       path: '/reports/sales/contingency-table',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.REPORTS_MENU.SALES_BY_TEAM',
    //       path: '/reports/ranking/teams',
    //       // icon: 'ant-design:setting-filled',
    //       view: 'ALL'
    //     }
    //   ]
    // },
    // {
    //   title: 'MENU.INVOICE',
    //   path: '/invoice',
    //   icon: 'ph:invoice-bold',
    //   view: 'ALL',
    //   children: [
    //     {
    //       title: 'MENU.INVOICE_MENU.BILLING',
    //       path: '/invoice',
    //       view: 'ALL'
    //     },
    //     {
    //       title: 'MENU.INVOICE_MENU.BILLING_ITEMS',
    //       path: '/invoice-items',
    //       view: 'ALL'
    //     }
    //     // {
    //     //   title: 'MENU.INVOICE_MENU.RECURRING_ITEMS',
    //     //   path: '/recurring-costs',
    //     //   view: 'ALL'
    //     // },
    //     // {
    //     //   title: 'MENU.INVOICE_MENU.PAYMENTS',
    //     //   path: '/accounting/payments',
    //     //   view: 'ALL'
    //     // }
    //   ]
    // },
    {
      title: 'MENU.SETTINGS',
      icon: 'ant-design:setting-filled',
      view: 'ALL',
      subject: AclSubjectEnum.SETTINGS,
      children: [
        {
          title: 'Integrations',
          path: '/settings/integrations',
          exact: true
        },
        {
          title: 'Europace',
          path: '/settings/integrations/europace'
        },
        {
          title: 'Activity',
          path: '/settings/activity'
        },
        {
          title: 'Company',
          path: '/settings/company',
          exact: true
        },
        {
          title: 'Mail-templates',
          path: '/settings/company/mail-templates',
          exact: true,
          action: (user) => user?.role === UserRoleEnum.OWNER
        },
        {
          title: 'Email inbox',
          path: '/settings/smtp'
        },
        {
          title: 'Widgets',
          path: '/settings/widgets',
          view: 'ALL',
          subject: AclSubjectEnum.SETTINGS,

          action: (user) => user?.role === UserRoleEnum.MAKLER
        },
        {
          title: 'Company Tree',
          path: '/settings/company-tree',

          action: (user) => user?.role === UserRoleEnum.OWNER
        }
      ]
    },
    {
      title: 'MENU.LEADS',
      path: '/leads',
      icon: 'mdi:leads-outline',
      view: 'ALL'
    }
  ].filter(Boolean);
};

export default navigation;

// (user.roleId === '65ca240bdb63cde73ba4c8af' ||
//       user.roleId === '65a7aabe399494fc3edd320c' ||
//       user.roleId === '65ca44bbdb63cde73ba4c9f4' ||
//       user.roleId === '683eb77b45d1498b00cee88a' ||
//       user.roleId === '65e735b9db63cde73ba4d7bc') &&
