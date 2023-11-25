const navigation = () => {
  return [
    {
      title: 'Home',
      path: '/dashboard/partner',
      icon: 'tabler:smart-home'
    },
    {
      title: 'Assigned lead',
      path: '/dashboard/partner/lead',
      icon: 'tabler:growth',
    },
    {
      title: 'Partner',
      path: '/partner',
      icon: 'carbon:user',
      badgeColor: 'primary',
      children: [
        {
          title: 'List',
          path: '/dashboard/partner/list'
        },
        {
          title: 'Add partner',
          path: '/dashboard/partner/add'
        }
      ]
    },


  ]
}

export default navigation
