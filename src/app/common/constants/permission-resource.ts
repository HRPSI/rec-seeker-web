export const PermissionResource = {
  Job: 'job',
  Company: 'company',
  Application: 'application',
  SeekerProfile: 'seeker_profile',
  CompanyProfile: 'company_profile',
} as const;

export type PermissionResourceKey =
  (typeof PermissionResource)[keyof typeof PermissionResource];
