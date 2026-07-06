import VerticalNavLink from './VerticalNavLink';
import VerticalNavGroup from './VerticalNavGroup';

import { useAuth } from '@/hooks/useAuth';
import NewVerticalNavSectionTitle from './NewVerticalNavSectionTitle';
import NewVerticalNavLink from './NewVerticalNavLink';

const resolveNavItemComponent = (item) => {
  if (item.sectionTitle) return NewVerticalNavSectionTitle;
  return NewVerticalNavLink;
};

const NewVirticalNavItems = (props) => {
  const { isOwner, user } = useAuth();

  const { verticalNavItems } = props;

  const RenderMenuItems = verticalNavItems?.map((item, index) => {
    if (item.action && !item.action(user)) {
      return null;
    }

    if (
      item.path === '/easykredit' &&
      ![
        '65a7aabe399494fc3edd320a',
        '65ca240bdb63cde73ba4c8ad',
        '65ca44bbdb63cde73ba4c9f2'
      ].includes(user?.roleData?.companyId)
    ) {
      return null;
    }

    const TagName = resolveNavItemComponent(item);

    if (item.view === 'OWNER' && !isOwner()) return null;

    return <TagName {...props} key={index} item={item} />;
  });

  return <>{RenderMenuItems}</>;
};

export default NewVirticalNavItems;
