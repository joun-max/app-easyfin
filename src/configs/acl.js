import { AbilityBuilder, Ability } from '@casl/ability';
import { UserRoleEnum } from '@/utils/userRoleEnum';

export const AppAbility = Ability;

/**
 * Please define your own Ability rules according to your app requirements.
 * We have just shown Admin and Client rules for demo purpose where
 * admin can manage everything and client can just visit ACL page
 */
const defineRulesFor = (role, subject) => {
  const { can, cannot, rules } = new AbilityBuilder(AppAbility);
  if (role === UserRoleEnum.OWNER || role === UserRoleEnum.ADMIN) {
    can('manage', 'all');
  } else if (role === UserRoleEnum.MANAGEMENT || role === UserRoleEnum.TIPGIVER) {
    can('manage', AclSubjectEnum.DASHBOARD);
    can('manage', AclSubjectEnum.CLEARANCE);
    can('manage', AclSubjectEnum.PROFILE);
    can('manage', AclSubjectEnum.WEBHOOK);
    can('manage', AclSubjectEnum.ACTIVITY);
  } else if (role === UserRoleEnum.MAKLER || role === UserRoleEnum.MAKLER) {
    can('manage', AclSubjectEnum.DASHBOARD);
    can('manage', AclSubjectEnum.LOAN_APPLICATIONS);
    can('manage', AclSubjectEnum.CUSTOMERS);
    can('manage', AclSubjectEnum.PARTNER_INVITE);
    can('manage', AclSubjectEnum.PARTNER_LIST);
    can('manage', AclSubjectEnum.PARTNER_REQUEST);
    can('manage', AclSubjectEnum.SETTINGS);
    can('manage', AclSubjectEnum.PARTNER_SHOW);
    can('manage', AclSubjectEnum.KANBAN);
    can('manage', AclSubjectEnum.LEAD);
    can('manage', AclSubjectEnum.PROFILE);
    cannot('manage', AclSubjectEnum.BANKS);
  } else if (role === UserRoleEnum.CUSTOMER) {
    can(['read'], AclSubjectEnum.DASHBOARD);
  } else {
    can(['read', 'create', 'update', 'delete'], subject);
  }

  return rules;
};

export const buildAbilityFor = (role, subject) => {
  return new AppAbility(defineRulesFor(role, subject), {
    // https://casl.js.org/v5/en/guide/subject-type-detection
    // @ts-ignore
    detectSubjectType: (object) => object.type
  });
};

export const defaultACLObj = {
  action: 'manage',
  subject: 'all'
};

export const AclSubjectEnum = {
  DASHBOARD: 'Dashboard',
  LOAN_APPLICATIONS: 'LoanApplications',
  PARTNER_INVITE: 'partnerInvite',
  PARTNER_LIST: 'partnerList',
  PARTNER_REQUEST: 'partnerRequest',
  CUSTOMERS: 'Customers',
  BANKS: 'Banks',
  SETTINGS: 'Settings',
  PARTNER_SHOW: 'Partner_show',
  KANBAN: 'Kanban',
  LEADS: 'Lead',
  CLEARANCE: 'Clearance',
  PROFILE: 'Profile',
  WEBHOOK: 'Webhook',
  ACTIVITY: 'Activity'
};

export default defineRulesFor;
