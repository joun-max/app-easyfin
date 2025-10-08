import { AclSubjectEnum } from '@/configs/acl';
import CustomerList from '@/views/pages/customers/CustomerList';
import List from '@/views/pages/customers/List';
import NewCustomer from '@/views/pages/customers/NewCustomer';
import React from 'react';

function Customers() {
  return (
    <>
      {/* <List /> */}
      <CustomerList />
    </>
  );
}

export default Customers;

Customers.acl = { action: 'manage', subject: AclSubjectEnum.CUSTOMERS };
