'use client';

import { SWRConfig } from 'swr';

export const SwrProvider = ({ children }) => {
  return (
    <SWRConfig
      value={{
        revalidateOnFocus: true,
        dedupingInterval: 2000,
        errorRetryCount: 3,
        fetcher: (...args) => fetch(...args).then(res => res.json())
      }}>
      {children}
    </SWRConfig>
  );
};