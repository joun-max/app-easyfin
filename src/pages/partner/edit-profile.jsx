import Edit from '@/views/pages/partnerDashboard/profile/edit';

const EditProfile = () => {
  return <Edit />;
};

EditProfile.acl = { action: 'manage', subject: 'all' };
export default EditProfile;
