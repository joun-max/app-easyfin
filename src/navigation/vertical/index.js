const navigation = () => {
  return [
    {
      title: 'MENU.HOME',
      path: '/dashboard',
      icon: 'ic:round-dashboard',
      view: 'ALL'
    },
    {
      title: 'MENU.LOAN_APPLICATION',
      path: '/dashboard/partner/applicants',
      icon: 'ep:list',
      view: 'ALL'
    },
    {
      title: 'MENU.PARTNER',
      path: '/partner',
      icon: 'fa6-solid:handshake',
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
      icon: 'fa6-solid:users',
      view: 'ALL'
    },
    {
      title: 'MENU.SETTINGS',
      path: '/settings',
      icon: 'ant-design:setting-filled',
      view: 'ALL'
    }
  ];
};

export default navigation;
