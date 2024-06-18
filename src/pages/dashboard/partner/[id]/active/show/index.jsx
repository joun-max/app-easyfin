

import RequestAcceptDetails from '@/views/pages/dashboard/partner/RequestAcceptDetails';
import React from 'react';

function index({ id }) {
  return <RequestAcceptDetails id={id}/>
}

export default index;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
