const navigation = () => {
  return [
    {
      title: 'Home',
      path: '/dashboard/partner',
      icon: 'tabler:smart-home'
    },
    {
      title: 'Loan application',
      path: '/dashboard/partner/applicants',
      icon: 'tabler:clipboard-list'
    },
    {
      title: 'Partner',
      path: '/partner',
      icon: 'carbon:user',
      badgeColor: 'primary',
      children: [
        {
          title: 'Invites',
          path: '/dashboard/partner/invites'
        },
        {
          title: 'Active List',
          path: '/dashboard/partner/active'
        },
        {
          title: 'Request List',
          path: '/dashboard/partner/request'
        },
        {
          title: 'Add partner',
          path: '/dashboard/partner/add'
        }
      ]
    },
    {
      title: 'Customers',
      path: '/dashboard/customers',
      icon: 'icon-park-outline:customer'
    },
    {
      title: 'Settings',
      path: '/settings',
      icon: 'lets-icons:setting-line-light'
    }
  ];
};

export default navigation;
