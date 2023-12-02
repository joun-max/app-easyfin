const navigation = () => {
  return [
    {
      title: 'Home',
      path: '/dashboard/partner',
      icon: 'tabler:smart-home'
    },
    {
      title: 'Companies',
      path: '/partner',
      icon: 'tabler:git-pull-request',
      badgeColor: 'primary',
      children: [
        {
          title: 'Request List',
          path: '/companies/requests'
        },
        {
          title: 'Active List',
          path: '/companies/active'
        },
        {
          title: 'Revised list',
          path: '/companies/revised'
        }
      ]
    }
  ];
};

export default navigation;
