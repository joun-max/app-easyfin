import IntigrationBox from '../IntigrationBox';
import EuropaceLogo from '@/images/europace_logo.svg';

function EuropaceIntigrations() {
  return (
    <>
      <IntigrationBox
        intigrationImage={EuropaceLogo}
        active={true}
        intigrationTitle="Eurospace"
        intigrationContent="Schnell und einfach soll sie sein, digital, sicher und sofort"
        link="/settings/integrations/europace"
      />
    </>
  );
}

export default EuropaceIntigrations;
