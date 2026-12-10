export type AnnouncementStatus =
  | "Published"
  | "Expired"
  | "Scheduled"
  | "Draft";

export type Announcement = {
  id: number;
  title: string;
  message: string;
  category: string;
  date: string;
  audience: string;
  views: number;
  status: AnnouncementStatus;
};

export const initialAnnouncements: Announcement[] = [
  {
    id: 1,
    title: "Welcome to TechNova!",
    message: "Welcome to TechNova! We are glad to have you on our team.",
    category: "General",
    date: "2025-06-20",
    audience: "All Employees",
    views: 2400,
    status: "Published",
  },
  {
    id: 2,
    title: "New Attendance Policy",
    message: "Please review the updated attendance policy and its guidelines.",
    category: "Policy",
    date: "2025-06-18",
    audience: "All Employees",
    views: 1200,
    status: "Published",
  },
  {
    id: 3,
    title: "Monthly Team Celebration",
    message: "Join us to celebrate this month's team achievements.",
    category: "Events",
    date: "2025-06-15",
    audience: "All Employees",
    views: 850,
    status: "Published",
  },
  {
    id: 4,
    title: "Health Insurance Updates",
    message: "Health insurance plan updates are ready for review.",
    category: "HR",
    date: "2025-06-12",
    audience: "All Employees",
    views: 620,
    status: "Draft",
  },
  {
    id: 5,
    title: "Year-End Town Hall",
    message: "Join the leadership team for our year-end company town hall.",
    category: "Events",
    date: "2026-12-15",
    audience: "All Employees",
    views: 0,
    status: "Scheduled",
  },
  {
    id: 6,
    title: "Holiday Office Schedule",
    message: "Review the updated office hours and holiday coverage plan.",
    category: "General",
    date: "2026-12-10",
    audience: "All Employees",
    views: 0,
    status: "Scheduled",
  },
  {
    id: 7,
    title: "Open Enrollment Reminder",
    message: "Complete your benefits selections before the enrollment window closes.",
    category: "HR",
    date: "2026-11-28",
    audience: "All Employees",
    views: 980,
    status: "Published",
  },
  {
    id: 8,
    title: "Security Awareness Training",
    message: "The annual security awareness training is available in the learning portal.",
    category: "Policy",
    date: "2026-11-24",
    audience: "All Employees",
    views: 1430,
    status: "Published",
  },
  {
    id: 9,
    title: "Benefits Enrollment Window",
    message: "The benefits enrollment window has closed. Contact HR with questions.",
    category: "HR",
    date: "2026-11-18",
    audience: "All Employees",
    views: 1640,
    status: "Expired",
  },
  {
    id: 10,
    title: "Quarterly Wellness Challenge",
    message: "The quarterly wellness challenge has ended. Thank you for participating.",
    category: "Events",
    date: "2026-11-15",
    audience: "All Employees",
    views: 790,
    status: "Expired",
  },
  {
    id: 11,
    title: "New Learning Resources",
    message: "Explore new courses and learning resources added to the employee portal.",
    category: "General",
    date: "2026-11-10",
    audience: "All Employees",
    views: 1120,
    status: "Published",
  },
  {
    id: 12,
    title: "Manager Feedback Session",
    message: "Draft details for the upcoming manager feedback session.",
    category: "HR",
    date: "2026-11-04",
    audience: "Managers",
    views: 0,
    status: "Draft",
  },
];

export type AnnouncementDraft = {
  id: number;
  title: string;
  message: string;
  category: string;
  priority: "High" | "Medium" | "Low";
  audience: string;
  publishDate: string;
  publishHour: string;
  publishMinute: string;
  publishPeriod: "AM" | "PM";
  updated: string;
  summary: string;
};

export type AnnouncementReviewSource = "draft" | "scheduled";

export const initialDraftAnnouncements: AnnouncementDraft[] = [
  {
    id: 4,
    title: "Health Insurance Updates",
    message: "Health insurance plan updates are ready for review.",
    category: "HR",
    priority: "Medium",
    audience: "All Employees",
    publishDate: "2026-12-05",
    publishHour: "10",
    publishMinute: "00",
    publishPeriod: "AM",
    updated: "Nov 29, 2026",
    summary: "Plan updates are ready for a final review.",
  },
  {
    id: 12,
    title: "Manager Feedback Session",
    message: "Draft details for the upcoming manager feedback session.",
    category: "HR",
    priority: "Medium",
    audience: "Managers",
    publishDate: "2026-12-06",
    publishHour: "11",
    publishMinute: "30",
    publishPeriod: "AM",
    updated: "Nov 25, 2026",
    summary: "Draft details for the upcoming manager session.",
  },
  {
    id: 13,
    title: "Remote Work Guidelines",
    message: "Guidance for the updated remote work policy.",
    category: "Policy",
    priority: "High",
    audience: "All Employees",
    publishDate: "2026-12-07",
    publishHour: "09",
    publishMinute: "00",
    publishPeriod: "AM",
    updated: "Nov 20, 2026",
    summary: "Guidance for the updated remote work policy.",
  },
  {
    id: 14,
    title: "Learning & Development Week",
    message: "Join our upcoming learning and development sessions.",
    category: "Events",
    priority: "Low",
    audience: "All Employees",
    publishDate: "2026-12-08",
    publishHour: "01",
    publishMinute: "00",
    publishPeriod: "PM",
    updated: "Nov 16, 2026",
    summary: "Training sessions and learning activities.",
  },
];

export type ScheduledAnnouncement = {
  id: number;
  title: string;
  message: string;
  date: string;
  time: string;
  audience: string;
  category: string;
  priority: "High" | "Medium" | "Low";
};

export const initialScheduledAnnouncements: ScheduledAnnouncement[] = [
  {
    id: 6,
    title: "Holiday Office Schedule",
    message: "Review the updated office hours and holiday coverage plan.",
    date: "2026-12-10",
    time: "10:00",
    audience: "All Employees",
    category: "General",
    priority: "Medium",
  },
  {
    id: 5,
    title: "Year-End Town Hall",
    message: "Join the leadership team for our year-end company town hall.",
    date: "2026-12-15",
    time: "11:00",
    audience: "All Employees",
    category: "Events",
    priority: "High",
  },
  {
    id: 103,
    title: "Planned IT Maintenance",
    message: "Scheduled maintenance will temporarily interrupt portal access.",
    date: "2026-12-18",
    time: "20:00",
    audience: "All Employees",
    category: "Policy",
    priority: "High",
  },
  {
    id: 104,
    title: "New Hire Orientation",
    message: "Join the upcoming orientation session for new employees.",
    date: "2026-12-22",
    time: "09:30",
    audience: "New Hires",
    category: "HR",
    priority: "Medium",
  },
  {
    id: 105,
    title: "January Benefits Q&A",
    message: "Bring your benefits questions to this employee Q&A session.",
    date: "2027-01-05",
    time: "13:00",
    audience: "All Employees",
    category: "HR",
    priority: "Low",
  },
];
