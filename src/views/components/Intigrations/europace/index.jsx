import IntigrationBox from '../IntigrationBox';
import EuropaceLogo from '@/images/europace_logo.svg';

function EuropaceIntigrations({ loading, integrations }) {
  return (
    <>
      <IntigrationBox
        intigrationImage={EuropaceLogo}
        loading={loading}
        active={integrations?.europace > 0}
        intigrationTitle="Europace"
        intigrationContent="Schnell und einfach soll sie sein, digital, sicher und sofort"
        link="/settings/integrations/europace"
      />
    </>
  );
}

export default EuropaceIntigrations;
