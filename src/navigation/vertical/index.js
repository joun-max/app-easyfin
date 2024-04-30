const navigation = () => {
  return [
    {
      title: 'MENU.HOME',
      path: '/dashboard',
      icon: 'tabler:smart-home'
    },
    {
      title: 'MENU.LOAN_APPLICATION',
      path: '/dashboard/partner/applicants',
      icon: 'tabler:clipboard-list'
    },
    {
      title: 'MENU.PARTNER',
      path: '/partner',
      icon: 'carbon:user',
      badgeColor: 'primary',
      children: [
        {
          title: 'Dashboards',
          path: '/dashboard/partner'
        },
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
      icon: 'icon-park-outline:customer'
    },
    {
      title: 'MENU.SETTINGS',
      path: '/settings',
      icon: 'lets-icons:setting-line-light'
    }
  ];
};

export default navigation;
