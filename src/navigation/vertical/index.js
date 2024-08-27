const navigation = () => {
  return [
    {
      title: 'MENU.HOME',
      path: '/dashboard',
      icon: 'material-symbols-light:dashboard-outline',
      view: 'ALL'
    },
    {
      title: 'MENU.LOAN_APPLICATION',
      path: '/dashboard/partner/applicants',
      icon: 'tabler:clipboard-list',
      view: 'ALL'
    },
    {
      title: 'MENU.PARTNER',
      path: '/partner',
      icon: 'ph:handshake-thin',
      badgeColor: 'primary',
      view: 'OWNER',
      children: [
        {
          title: 'MENU.INVITES',
          path: '/dashboard/partner/invites'
        },
        {
          title: 'MENU.ACTIVE_LIST',
          path: '/dashboard/partner/active'
        },
        {
          title: 'MENU.REQUEST_LIST',
          path: '/dashboard/partner/request'
        }
      ]
    },
    {
      title: 'MENU.CUSTOMERS',
      path: '/dashboard/customers',
      icon: 'ph:users-three-thin',
      view: 'ALL'
    },
    {
      title: 'MENU.SETTINGS',
      path: '/settings',
      icon: 'lets-icons:setting-line-light',
      view: 'ALL'
    }
  ];
};

export default navigation;
