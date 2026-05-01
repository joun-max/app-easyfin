import React from 'react';

import BlauDirect from '@/images/blauDirekt.svg';

import IntigrationBox from '../IntigrationBox';

function BlauDirectIntigrations({ loading, integrations }) {
  return (
    <>
      <IntigrationBox
        intigrationImage={BlauDirect}
        active={true}
        loading={loading}
        intigrationTitle="Blau Direkt"
        intigrationContent="Vereinfachung im Versicherungs- und Investmentbereich treibt uns seit mehr als zwanzig
            Jahren an"
        link="/settings/integrations/blaudirekt"
      />
    </>
  );
}

export default BlauDirectIntigrations;
