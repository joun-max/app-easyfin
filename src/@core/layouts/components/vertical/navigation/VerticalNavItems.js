// ** Custom Menu Components
import VerticalNavLink from './VerticalNavLink';
import VerticalNavGroup from './VerticalNavGroup';
import VerticalNavSectionTitle from './VerticalNavSectionTitle';
import { useAuth } from '@/hooks/useAuth';

const resolveNavItemComponent = (item) => {
  if (item.sectionTitle) return VerticalNavSectionTitle;
  if (item.children) return VerticalNavGroup;
  return VerticalNavLink;
};

const VerticalNavItems = (props) => {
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

export default VerticalNavItems;
