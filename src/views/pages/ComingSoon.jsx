import React from 'react';

const ComingSoon = () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '60vh',
        fontSize: '40px',
        fontWeight: '600',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
      <Translations text="COMMON.COMING_SOON" />
    </div>
  );
};

export default ComingSoon;
