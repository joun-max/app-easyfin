import React from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import ProfileForm from '@/views/components/forms/profile/ProfileForm';

function PersonalData() {
  return (
    <>
      <AccordianComp id="panel1" header="Personen- und Kontaktdaten">
        <ProfileForm/>
      </AccordianComp>
    </>
  );
}

export default PersonalData;
