import React from 'react';
import BlankLayoutWithAppBar from '@/@core/layouts/BlankLayoutWithAppBar';
const Pools = () => {
  return <div>Pools</div>;
};
Pools.getLayout = (page) => <BlankLayoutWithAppBar>{page}</BlankLayoutWithAppBar>;
Pools.guestGuard = false;
export default Pools;
