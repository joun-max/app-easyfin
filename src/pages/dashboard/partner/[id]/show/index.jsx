

import Details from '@/views/pages/dashboard/partner/Details';
import React from 'react';

function ShowCompanyDetails({ id }) {
  return <Details id={id} />;
}

export default ShowCompanyDetails;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
