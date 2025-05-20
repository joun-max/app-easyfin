import OfferBlock from '@/views/pages/dashboard/partner/OfferBlock';
import React from 'react';

const Offers = ({ offers }) => {
  return (
    <>
      {offers?.ergebnisse.map((offer, index) => (
        <OfferBlock offer={offer} key={index} index={index}/>
      ))}
    </>
  );
};

export default Offers;
