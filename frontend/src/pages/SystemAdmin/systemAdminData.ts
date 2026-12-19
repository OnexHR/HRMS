export type RequestStatus = "Draft" | "Pending Verification" | "Under Review" | "Awaiting Applicant Response" | "Approved" | "Rejected";
export type ReviewableRequestStatus = Extract<RequestStatus, "Pending Verification" | "Under Review" | "Awaiting Applicant Response">;
export type RegistrationBranch = {
  branchName: string;
  branchAddress: string;
  country: string;
  state: string;
  city: string;
  postalCode: string;
  contactNumber: string;
  email: string;
};
export type RegistrationFile = {
  fieldName: string;
  originalName: string;
  mimeType?: string;
  size?: number;
  uploadedAt?: string;
  placeholderOnly?: boolean;
};
export type VerificationChecklist = {
  organizationInfo: boolean;
  applicantInfo: boolean;
  contactInfo: boolean;
  documents: boolean;
};
export type ReviewNote = {
  id: string;
  adminName: string;
  text: string;
  createdAt: string;
};
export type ReviewTimelineEvent = {
  id: string;
  event: string;
  actor: string;
  createdAt: string;
};
export type Registration = {
  registrationId: string;
  organizationName: string;
  organizationType: string;
  industry: string;
  officialEmail: string;
  website: string;
  contactNumber: string;
  registrationNumber?: string;
  taxIdentificationNumber?: string;
  companyLogo?: RegistrationFile | null;
  registeredAddress: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  branches?: RegistrationBranch[];
  registrationStatus: RequestStatus;
  createdAt: string;
  lastUpdatedAt?: string;
  organizationSize?: string;
  organizationDescription?: string;
  representativeRelationship?: string;
  verificationChecklist?: VerificationChecklist;
  internalNotes?: ReviewNote[];
  timeline?: ReviewTimelineEvent[];
  documents?: RegistrationFile[];
  declarationAccepted?: boolean;
  authorizedRepresentative: {
    fullName: string;
    designation: string;
    officialEmail: string;
    mobileNumber: string;
    emailVerified?: boolean;
    mobileVerified?: boolean;
  };
};

export type Organization = {
  id: string;
  name: string;
  industry: string;
  plan: string;
  users: number;
  owner: string;
  email: string;
  region: string;
  createdAt: string;
  status: "Active" | "Suspended";
  internalNotes?: ReviewNote[];
};

export type PlatformUser = {
  id: string;
  name: string;
  email: string;
  role: "Organization Admin" | "HR Admin" | "Manager" | "Employee";
  organization: string;
  status: "Active" | "Suspended";
  lastLogin: string;
  designation?: string;
  phone?: string;
  createdAt?: string;
  primaryAdmin?: boolean;
};

export type Announcement = {
  id: string;
  title: string;
  message: string;
  audience: string;
  status: "Published" | "Draft" | "Scheduled" | "Expired";
  createdAt: string;
};

export type GlobalNotification = {
  id: string;
  title: string;
  message: string;
  audience: string;
  recipientUserId?: string;
  recipientEmail?: string;
  channel: "In-app" | "Email" | "Both";
  status: "Sent" | "Scheduled";
  createdAt: string;
};

export type ActivityEntry = {
  id: string;
  actor: string;
  action: string;
  target: string;
  category: "Organization" | "User" | "Announcement" | "System";
  createdAt: string;
};

export type PlatformSettings = {
  platformName: string;
  supportEmail: string;
  timezone: string;
  defaultPlan: string;
  maintenanceMode: boolean;
  allowSelfRegistration: boolean;
  emailNotifications: boolean;
};

export type AdminData = {
  requests: Registration[];
  organizations: Organization[];
  users: PlatformUser[];
  announcements: Announcement[];
  notifications: GlobalNotification[];
  activities: ActivityEntry[];
  settings: PlatformSettings;
};

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

export function createInitialData(): AdminData {
  const requests: Registration[] = [
    { registrationId: "REG-2026-1048", organizationName: "Northstar Technologies", organizationType: "Private Limited", industry: "Information Technology", officialEmail: "admin@northstar.example", website: "https://northstar.example", contactNumber: "+91 98765 43210", registrationNumber: "U72900KA2021PTC150001", taxIdentificationNumber: "29AABCN1234F1Z5", companyLogo: { fieldName: "companyLogo", originalName: "northstar-logo.png", mimeType: "image/png", placeholderOnly: true }, registeredAddress: "48 MG Road", city: "Bengaluru", state: "Karnataka", country: "India", postalCode: "560001", branches: [{ branchName: "Northstar Mumbai", branchAddress: "20 BKC Road", country: "India", state: "Maharashtra", city: "Mumbai", postalCode: "400051", contactNumber: "+91 98765 43212", email: "mumbai@northstar.example" }], registrationStatus: "Pending Verification", createdAt: daysAgo(1), documents: [{ fieldName: "registrationCertificate", originalName: "northstar-registration.pdf" }, { fieldName: "gstCertificate", originalName: "northstar-gst.pdf" }], declarationAccepted: true, authorizedRepresentative: { fullName: "Aarav Mehta", designation: "Director", officialEmail: "aarav@northstar.example", mobileNumber: "+91 98765 43211", emailVerified: true, mobileVerified: true } },
    { registrationId: "REG-2026-1047", organizationName: "Cedar & Finch Healthcare", organizationType: "Private Limited", industry: "Healthcare", officialEmail: "people@cedarfinch.example", website: "https://cedarfinch.example", contactNumber: "+91 99887 66554", registeredAddress: "10 Park Street", city: "Kolkata", state: "West Bengal", country: "India", postalCode: "700016", registrationStatus: "Pending Verification", createdAt: daysAgo(2), authorizedRepresentative: { fullName: "Isha Roy", designation: "Head of People", officialEmail: "isha@cedarfinch.example", mobileNumber: "+91 99887 66555" } },
    { registrationId: "REG-2026-1046", organizationName: "Blue Peak Logistics", organizationType: "Partnership", industry: "Logistics", officialEmail: "ops@bluepeak.example", website: "https://bluepeak.example", contactNumber: "+91 91234 56780", companyLogo: { fieldName: "companyLogo", originalName: "bluepeak-logo-placeholder.png", mimeType: "image/png", placeholderOnly: true }, registeredAddress: "22 Ring Road", city: "Delhi", state: "Delhi", country: "India", postalCode: "110001", registrationStatus: "Approved", createdAt: daysAgo(4), authorizedRepresentative: { fullName: "Kabir Sethi", designation: "Managing Partner", officialEmail: "kabir@bluepeak.example", mobileNumber: "+91 91234 56781" } },
    { registrationId: "REG-2026-1045", organizationName: "Willow Education Group", organizationType: "Trust", industry: "Education", officialEmail: "hr@willowedu.example", website: "https://willowedu.example", contactNumber: "+91 90000 11223", registeredAddress: "7 College Road", city: "Pune", state: "Maharashtra", country: "India", postalCode: "411001", registrationStatus: "Pending Verification", createdAt: daysAgo(6), authorizedRepresentative: { fullName: "Diya Kulkarni", designation: "Trustee", officialEmail: "diya@willowedu.example", mobileNumber: "+91 90000 11224" } },
    { registrationId: "REG-2026-1044", organizationName: "Meridian Retail Labs", organizationType: "Public Limited", industry: "Retail", officialEmail: "team@meridian.example", website: "https://meridian.example", contactNumber: "+91 98888 77665", registeredAddress: "19 Residency Road", city: "Hyderabad", state: "Telangana", country: "India", postalCode: "500001", registrationStatus: "Rejected", createdAt: daysAgo(9), authorizedRepresentative: { fullName: "Rehan Ali", designation: "Founder", officialEmail: "rehan@meridian.example", mobileNumber: "+91 98888 77666" } },
    { registrationId: "REG-2026-1043", organizationName: "Copperline Design Studio", organizationType: "LLP", industry: "Design", officialEmail: "hello@copperline.example", website: "https://copperline.example", contactNumber: "+91 97777 66554", registeredAddress: "5 Indiranagar", city: "Bengaluru", state: "Karnataka", country: "India", postalCode: "560038", registrationStatus: "Approved", createdAt: daysAgo(13), authorizedRepresentative: { fullName: "Tara Bose", designation: "Partner", officialEmail: "tara@copperline.example", mobileNumber: "+91 97777 66555" } },
    { registrationId: "REG-2026-1042", organizationName: "Evergreen Energy", organizationType: "Private Limited", industry: "Energy", officialEmail: "people@evergreen.example", website: "https://evergreen.example", contactNumber: "+91 96666 55443", registeredAddress: "31 River View", city: "Ahmedabad", state: "Gujarat", country: "India", postalCode: "380001", registrationStatus: "Pending Verification", createdAt: daysAgo(18), authorizedRepresentative: { fullName: "Nikhil Shah", designation: "Director", officialEmail: "nikhil@evergreen.example", mobileNumber: "+91 96666 55444" } },
    { registrationId: "REG-2026-1041", organizationName: "Silver Fern Foods", organizationType: "Private Limited", industry: "Food & Beverage", officialEmail: "hr@silverfern.example", website: "https://silverfern.example", contactNumber: "+91 95555 44332", registeredAddress: "14 Lake Road", city: "Jaipur", state: "Rajasthan", country: "India", postalCode: "302001", registrationStatus: "Pending Verification", createdAt: daysAgo(22), authorizedRepresentative: { fullName: "Mira Das", designation: "Operations Lead", officialEmail: "mira@silverfern.example", mobileNumber: "+91 95555 44333" } },
  ];

  const placeholderDocumentFields = [
    ["registrationCertificate", "Certificate of Incorporation / Registration"],
    ["gstCertificate", "Tax Registration Document"],
    ["supportingDocuments", "Business Proof"],
    ["additionalDocuments", "Other Supporting Documents"],
  ] as const;
  const enrichedRequests = requests.map((request, index): Registration => {
    const createdAt = new Date(request.createdAt);
    const registrationStatus: RequestStatus = index === 1 ? "Under Review" : request.registrationStatus;
    const timeline = [{
      id: `${request.registrationId}-submitted`,
      event: "Application Submitted",
      actor: "Applicant",
      createdAt: request.createdAt,
    }];
    if (registrationStatus !== "Pending Verification") {
      timeline.push({
        id: `${request.registrationId}-review`,
        event: "Review Started",
        actor: "Platform Admin",
        createdAt: new Date(createdAt.getTime() + 60 * 60 * 1000).toISOString(),
      });
    }
    if (registrationStatus === "Under Review") {
      timeline.push({
        id: `${request.registrationId}-information-requested`,
        event: "Additional Information Requested",
        actor: "Platform Admin",
        createdAt: new Date(createdAt.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      });
      timeline.push({
        id: `${request.registrationId}-applicant-responded`,
        event: "Applicant Responded",
        actor: "Applicant",
        createdAt: new Date(createdAt.getTime() + 3 * 60 * 60 * 1000).toISOString(),
      });
    }
    if (registrationStatus === "Approved") {
      timeline.push({
        id: `${request.registrationId}-approved`,
        event: "Application Approved",
        actor: "Platform Admin",
        createdAt: new Date(createdAt.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      });
    } else if (registrationStatus === "Rejected") {
      timeline.push({
        id: `${request.registrationId}-rejected`,
        event: "Application Rejected",
        actor: "Platform Admin",
        createdAt: new Date(createdAt.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      });
    }
    return {
      ...request,
      authorizedRepresentative: {
        ...request.authorizedRepresentative,
        emailVerified: request.authorizedRepresentative.emailVerified ?? true,
        mobileVerified: request.authorizedRepresentative.mobileVerified ?? true,
      },
      registrationStatus,
      lastUpdatedAt: timeline[timeline.length - 1].createdAt,
      organizationSize: ["11–50 employees", "51–200 employees", "201–500 employees"][index % 3],
      organizationDescription: `${request.organizationName} organization profile for review.`,
      representativeRelationship: request.authorizedRepresentative.designation,
      documents: placeholderDocumentFields.map(([fieldName, title]) => ({
        fieldName,
        originalName: `${fieldName}.txt`,
        mimeType: "text/plain",
        uploadedAt: request.createdAt,
        placeholderOnly: true,
        size: title.length,
      })),
      verificationChecklist: {
        organizationInfo: false,
        applicantInfo: false,
        contactInfo: false,
        documents: false,
      },
      internalNotes: [],
      timeline,
    };
  });

  const organizations: Organization[] = [
    { id: "ORG-0214", name: "Blue Peak Logistics", industry: "Logistics", plan: "Enterprise", users: 248, owner: "Kabir Sethi", email: "kabir@bluepeak.example", region: "North", createdAt: daysAgo(120), status: "Active" },
    { id: "ORG-0213", name: "Copperline Design Studio", industry: "Design", plan: "Professional", users: 74, owner: "Tara Bose", email: "tara@copperline.example", region: "South", createdAt: daysAgo(96), status: "Active" },
    { id: "ORG-0212", name: "Willow Education Group", industry: "Education", plan: "Starter", users: 38, owner: "Diya Kulkarni", email: "diya@willowedu.example", region: "West", createdAt: daysAgo(69), status: "Active" },
    { id: "ORG-0208", name: "Summit Finance Group", industry: "Finance", plan: "Professional", users: 31, owner: "Mihir Shah", email: "mihir@summitfinance.example", region: "East", createdAt: daysAgo(25), status: "Active" },
    { id: "ORG-0211", name: "Meridian Retail Labs", industry: "Retail", plan: "Professional", users: 126, owner: "Rehan Ali", email: "rehan@meridian.example", region: "South", createdAt: daysAgo(55), status: "Suspended" },
    { id: "ORG-0210", name: "Evergreen Energy", industry: "Energy", plan: "Enterprise", users: 192, owner: "Nikhil Shah", email: "nikhil@evergreen.example", region: "West", createdAt: daysAgo(34), status: "Active" },
    { id: "ORG-0209", name: "Silver Fern Foods", industry: "Food & Beverage", plan: "Starter", users: 22, owner: "Mira Das", email: "mira@silverfern.example", region: "North", createdAt: daysAgo(18), status: "Active" },
    { id: "ORG-0207", name: "Crescent Media Works", industry: "Media", plan: "Starter", users: 17, owner: "Aditi Verma", email: "aditi@crescent.example", region: "East", createdAt: daysAgo(10), status: "Active" },
    { id: "ORG-0206", name: "Lattice Biotech", industry: "Healthcare", plan: "Professional", users: 14, owner: "Sameer Nair", email: "sameer@lattice.example", region: "South", createdAt: daysAgo(7), status: "Active" },
  ];

  return {
    requests: enrichedRequests,
    organizations,
    users: [
      { id: "USR-9081", name: "Kabir Sethi", email: "kabir@bluepeak.example", role: "Organization Admin", organization: "Blue Peak Logistics", status: "Active", lastLogin: daysAgo(0) },
      { id: "USR-9082", name: "Meera Iyer", email: "meera@bluepeak.example", role: "HR Admin", organization: "Blue Peak Logistics", status: "Active", lastLogin: daysAgo(0) },
      { id: "USR-9080", name: "Tara Bose", email: "tara@copperline.example", role: "Organization Admin", organization: "Copperline Design Studio", status: "Active", lastLogin: daysAgo(1) },
      { id: "USR-9079", name: "Rohan Kapoor", email: "rohan@bluepeak.example", role: "Manager", organization: "Blue Peak Logistics", status: "Active", lastLogin: daysAgo(1) },
      { id: "USR-9078", name: "Mira Das", email: "mira@silverfern.example", role: "Organization Admin", organization: "Silver Fern Foods", status: "Active", lastLogin: daysAgo(2) },
      { id: "USR-9077", name: "Anaya Sen", email: "anaya@copperline.example", role: "Employee", organization: "Copperline Design Studio", status: "Active", lastLogin: daysAgo(3) },
      { id: "USR-9076", name: "Rehan Ali", email: "rehan@meridian.example", role: "Organization Admin", organization: "Meridian Retail Labs", status: "Suspended", lastLogin: daysAgo(16) },
      { id: "USR-9075", name: "Nikhil Shah", email: "nikhil@evergreen.example", role: "Organization Admin", organization: "Evergreen Energy", status: "Active", lastLogin: daysAgo(0) },
      { id: "USR-9074", name: "Isha Roy", email: "isha@cedarfinch.example", role: "Manager", organization: "Cedar & Finch Healthcare", status: "Active", lastLogin: daysAgo(4) },
    ],
    announcements: [
      { id: "ANN-032", title: "Platform maintenance window", message: "Scheduled maintenance is planned for Saturday, 11:00 PM–1:00 AM IST.", audience: "All organizations", status: "Published", createdAt: daysAgo(2) },
      { id: "ANN-031", title: "New payroll exports", message: "Payroll administrators can now download monthly exports from Reports.", audience: "Organization Admins", status: "Published", createdAt: daysAgo(8) },
      { id: "ANN-030", title: "Welcome to OnexHR", message: "A quick guide to setting up your organization workspace.", audience: "New organizations", status: "Draft", createdAt: daysAgo(14) },
      { id: "ANN-029", title: "Workforce planning resources", message: "Updated workforce planning resources are now available to organization administrators.", audience: "Organization Admins", status: "Published", createdAt: daysAgo(12) },
      { id: "ANN-028", title: "Quarterly platform update", message: "Review the latest platform improvements and upcoming releases.", audience: "All organizations", status: "Published", createdAt: daysAgo(16) },
      { id: "ANN-027", title: "Security best practices", message: "Review account security guidance and enable multi-factor authentication.", audience: "All organizations", status: "Published", createdAt: daysAgo(20) },
    ],
    notifications: [
      { id: "NTF-121", title: "Maintenance reminder", message: "Platform maintenance begins Saturday at 11:00 PM IST.", audience: "All organizations", channel: "Both", status: "Sent", createdAt: daysAgo(1) },
      { id: "NTF-120", title: "Complete your workspace setup", message: "Add your team members and finish setting up your workspace.", audience: "New organizations", channel: "In-app", status: "Sent", createdAt: daysAgo(5) },
      { id: "NTF-119", title: "Payroll export is ready", message: "Your monthly payroll export is ready to download.", audience: "Organization Admins", channel: "Email", status: "Sent", createdAt: daysAgo(9) },
      { id: "NTF-118", title: "Workforce planning resources", message: "New planning resources are ready for your organization.", audience: "Organization Admins", channel: "Email", status: "Sent", createdAt: daysAgo(11) },
      { id: "NTF-117", title: "Quarterly platform update", message: "See what's new in the latest OnexHR platform update.", audience: "All organizations", channel: "In-app", status: "Sent", createdAt: daysAgo(15) },
      { id: "NTF-116", title: "Security best practices", message: "Review account security guidance for your workspace.", audience: "All organizations", channel: "Email", status: "Sent", createdAt: daysAgo(19) },
    ],
    activities: [
      { id: "ACT-601", actor: "Platform Admin", action: "Reviewed registration request", target: "Blue Peak Logistics", category: "Organization", createdAt: daysAgo(1) },
      { id: "ACT-600", actor: "Platform Admin", action: "Published announcement", target: "Platform maintenance window", category: "Announcement", createdAt: daysAgo(2) },
      { id: "ACT-599", actor: "Platform Admin", action: "Suspended organization", target: "Meridian Retail Labs", category: "Organization", createdAt: daysAgo(3) },
      { id: "ACT-598", actor: "Platform Admin", action: "Updated user access", target: "Rehan Ali", category: "User", createdAt: daysAgo(4) },
      { id: "ACT-597", actor: "Platform Admin", action: "Sent global notification", target: "Maintenance reminder", category: "System", createdAt: daysAgo(5) },
      { id: "ACT-596", actor: "Platform Admin", action: "Approved registration", target: "Copperline Design Studio", category: "Organization", createdAt: daysAgo(8) },
      { id: "ACT-595", actor: "Platform Admin", action: "Created announcement draft", target: "Welcome to OnexHR", category: "Announcement", createdAt: daysAgo(10) },
      { id: "ACT-594", actor: "Platform Admin", action: "Added platform user", target: "Anaya Sen", category: "User", createdAt: daysAgo(12) },
    ],
    settings: {
      platformName: "OnexHR",
      supportEmail: "support@onexhr.example",
      timezone: "Asia/Kolkata",
      defaultPlan: "Starter",
      maintenanceMode: false,
      allowSelfRegistration: true,
      emailNotifications: true,
    },
  };
}

export const REGISTRATION_CHART = [
  { month: "Jan", count: 18 }, { month: "Feb", count: 24 }, { month: "Mar", count: 21 },
  { month: "Apr", count: 29 }, { month: "May", count: 34 }, { month: "Jun", count: 31 },
  { month: "Jul", count: 42 }, { month: "Aug", count: 39 }, { month: "Sep", count: 48 },
  { month: "Oct", count: 53 }, { month: "Nov", count: 57 }, { month: "Dec", count: 64 },
];
