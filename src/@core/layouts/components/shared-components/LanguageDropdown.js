// ** Icon Imports
import Icon from 'src/@core/components/icon';

// ** Third Party Import
import { useTranslation } from 'react-i18next';

// ** Custom Components Imports
import OptionsMenu from 'src/@core/components/option-menu';

const LanguageDropdown = ({ settings, saveSettings }) => {
  // ** Hook
  const { i18n } = useTranslation();

  const handleLangItemClick = (lang) => {
    i18n.changeLanguage(lang);
  };

  return (
    <OptionsMenu
      iconButtonProps={{ color: 'inherit' }}
      sx={{ padding: 0, borderRight: '1px solid #bbb' }}
      icon={<Icon fontSize="1.5rem" icon="material-symbols:language" />}
      menuProps={{ sx: { '& .MuiMenu-paper': { mt: 4.5, minWidth: 130 } } }}
      options={[
        {
          text: 'German',
          menuItemProps: {
            sx: { py: 2 },
            selected: i18n.language === 'de',
            onClick: () => {
              handleLangItemClick('de');
              saveSettings?.({ ...settings, direction: 'ltr' });
            }
          }
        },
        {
          text: 'English',
          menuItemProps: {
            sx: { py: 2 },
            selected: i18n.language === 'en',
            onClick: () => {
              handleLangItemClick('en');
              saveSettings?.({ ...settings, direction: 'ltr' });
            }
          }
        }
      ]}
    />
  );
};

export default LanguageDropdown;
