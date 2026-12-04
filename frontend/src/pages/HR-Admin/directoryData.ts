import type { DirectoryProfile } from "./EmployeeManagement/ProfileDetailsModal";

export type Employee = DirectoryProfile & {
  type: "employee";
  firstName: string;
  lastName: string;
  endDate: string;
  dateOfBirth: string;
  emergencyContact: string;
  address: string;
  skills: string;
  bio: string;
  reportingManagerId: string;
};

export type Manager = DirectoryProfile & {
  type: "manager";
  firstName: string;
  lastName: string;
  endDate: string;
  dateOfBirth: string;
  emergencyContact: string;
  address: string;
  skills: string;
  bio: string;
  reportingAdminId: string;
};

function makeEmployee(
  employeeCode: string,
  name: string,
  designation: string,
  department: string,
  email: string,
  phone: string,
  image: string,
  joinDate: string,
  reportingManagerId = "EMP003",
  reportingTo = "Rohan Mehta",
): Employee {
  const [firstName, ...lastNameParts] = name.split(" ");
  return {
    type: "employee",
    employeeCode,
    firstName,
    lastName: lastNameParts.join(" "),
    name,
    designation,
    department,
    email,
    phone,
    status: "Active",
    image,
    joinDate,
    endDate: "2099-12-31",
    gender: "Prefer not to say",
    emergencyContact: "",
    dateOfBirth: "",
    address: "",
    skills: "",
    bio: "",
    reportingManagerId,
    reportingTo,
  };
}

function makeManager(
  employeeCode: string,
  name: string,
  designation: string,
  department: string,
  teamSize: number,
  image: string,
  email: string,
  phone: string,
  joinDate: string,
  yearsExperience: string,
  rating: string,
  status = "Active",
): Manager {
  const [firstName, ...lastNameParts] = name.split(" ");
  return {
    type: "manager",
    employeeCode,
    firstName,
    lastName: lastNameParts.join(" "),
    name,
    designation,
    department,
    teamSize,
    status,
    image,
    email,
    phone,
    joinDate,
    yearsExperience,
    rating,
    gender: "Prefer not to say",
    endDate: "2099-12-31",
    dateOfBirth: "",
    emergencyContact: "",
    address: "",
    skills: "",
    bio: "",
    reportingAdminId: "hr-admin-demo",
    reportingTo: "HR Admin",
  };
}

export const INITIAL_EMPLOYEES: Employee[] = [
  makeEmployee("EMP001", "Aditya Sharma", "Software Developer", "Engineering", "aditya.sharma@company.com", "+91 98765 43211", "https://i.pravatar.cc/150?img=12", "2022-04-04"),
  makeEmployee("EMP002", "Sneha Roy", "Frontend Developer", "Engineering", "sneha.roy@company.com", "+91 98765 43212", "https://i.pravatar.cc/150?img=47", "2021-09-13"),
  makeEmployee("EMP003", "Rohan Mehta", "Backend Developer", "Engineering", "rohan.mehta@company.com", "+91 98765 43213", "https://i.pravatar.cc/150?img=13", "2020-06-08"),
  makeEmployee("EMP004", "Priya Das", "UI/UX Designer", "Design", "priya.das@company.com", "+91 98765 43214", "https://i.pravatar.cc/150?img=44", "2023-02-20"),
  makeEmployee("EMP005", "Arjun Singh", "Product Manager", "Product", "arjun.singh@company.com", "+91 98765 43215", "https://i.pravatar.cc/150?img=11", "2022-01-17"),
  makeEmployee("EMP006", "Tanya Kapoor", "HR Executive", "HR", "tanya.kapoor@company.com", "+91 98765 43216", "https://i.pravatar.cc/150?img=45", "2024-03-11"),
  makeEmployee("EMP011", "Ishita Verma", "Data Analyst", "Engineering", "ishita.verma@company.com", "+91 98765 43221", "https://i.pravatar.cc/150?img=49", "2024-05-06"),
  makeEmployee("EMP012", "Kabir Rao", "QA Engineer", "Engineering", "kabir.rao@company.com", "+91 98765 43222", "https://i.pravatar.cc/150?img=60", "2023-08-14"),
  makeEmployee("EMP013", "Meera Nair", "Product Designer", "Design", "meera.nair@company.com", "+91 98765 43223", "https://i.pravatar.cc/150?img=32", "2024-01-22", "EMP008", "Karan Malhotra"),
  makeEmployee("EMP014", "Dev Patel", "HR Specialist", "HR", "dev.patel@company.com", "+91 98765 43224", "https://i.pravatar.cc/150?img=68", "2023-11-13", "EMP009", "Neha Kapoor"),
  makeEmployee("EMP015", "Nikhil Joshi", "Software Engineer", "Engineering", "nikhil.joshi@company.com", "+91 98765 43228", "https://i.pravatar.cc/150?img=14", "2024-07-08", "EMP003", "Rohan Mehta"),
  makeEmployee("EMP016", "Aisha Khan", "HR Coordinator", "HR", "aisha.khan@company.com", "+91 98765 43229", "https://i.pravatar.cc/150?img=15", "2024-09-16", "EMP006", "Tanya Kapoor"),
  makeEmployee("EMP017", "Rahul Sen", "Product Analyst", "Product", "rahul.sen@company.com", "+91 98765 43230", "https://i.pravatar.cc/150?img=16", "2023-12-04", "EMP005", "Arjun Singh"),
  makeEmployee("EMP018", "Pooja Menon", "Operations Analyst", "Operations", "pooja.menon@company.com", "+91 98765 43231", "https://i.pravatar.cc/150?img=17", "2024-06-17", "MGR011", "Ananya Bose"),
  makeEmployee("EMP019", "Farhan Ali", "Finance Analyst", "Finance", "farhan.ali@company.com", "+91 98765 43232", "https://i.pravatar.cc/150?img=18", "2023-10-23", "MGR012", "Rahul Verma"),
  makeEmployee("EMP020", "Kavya Pillai", "Customer Success Associate", "Customer Success", "kavya.pillai@company.com", "+91 98765 43233", "https://i.pravatar.cc/150?img=19", "2024-08-12", "MGR013", "Sana Iqbal"),
];

export const INITIAL_MANAGERS: Manager[] = [
  makeManager("EMP003", "Rohan Mehta", "Senior Manager", "Engineering", 24, "https://i.pravatar.cc/100?img=12", "rohan.mehta@company.com", "+91 98765 43210", "2021-01-15", "5+", "4.8"),
  makeManager("EMP004", "Priya Das", "Engineering Manager", "Engineering", 18, "https://i.pravatar.cc/100?img=47", "priya.das@company.com", "+91 98765 43217", "2022-03-01", "4+", "4.7"),
  makeManager("EMP005", "Arjun Singh", "Product Manager", "Product", 16, "https://i.pravatar.cc/100?img=13", "arjun.singh@company.com", "+91 98765 43218", "2020-07-20", "6+", "4.9"),
  makeManager("EMP006", "Tanya Kapoor", "HR Manager", "HR", 12, "https://i.pravatar.cc/100?img=44", "tanya.kapoor@company.com", "+91 98765 43219", "2023-02-13", "3+", "4.6"),
  makeManager("EMP007", "Sneha Roy", "Design Manager", "Design", 14, "https://i.pravatar.cc/100?img=45", "sneha.roy@company.com", "+91 98765 43220", "2021-11-08", "5+", "4.8", "On Leave"),
  makeManager("EMP008", "Karan Malhotra", "Design Manager", "Design", 8, "https://i.pravatar.cc/100?img=52", "karan.malhotra@company.com", "+91 98765 43225", "2023-06-05", "4+", "4.7"),
  makeManager("EMP009", "Neha Kapoor", "HR Manager", "HR", 10, "https://i.pravatar.cc/100?img=56", "neha.kapoor@company.com", "+91 98765 43226", "2022-09-12", "5+", "4.8"),
  makeManager("EMP010", "Vikram Shah", "Operations Manager", "Operations", 11, "https://i.pravatar.cc/100?img=59", "vikram.shah@company.com", "+91 98765 43227", "2020-12-01", "6+", "4.9"),
  makeManager("MGR011", "Ananya Bose", "Operations Manager", "Operations", 9, "https://i.pravatar.cc/100?img=48", "ananya.bose@company.com", "+91 98765 43234", "2022-05-09", "4+", "4.7"),
  makeManager("MGR012", "Rahul Verma", "Finance Manager", "Finance", 7, "https://i.pravatar.cc/100?img=57", "rahul.verma@company.com", "+91 98765 43235", "2021-08-16", "5+", "4.8"),
  makeManager("MGR013", "Sana Iqbal", "Customer Success Manager", "Customer Success", 11, "https://i.pravatar.cc/100?img=58", "sana.iqbal@company.com", "+91 98765 43236", "2020-10-12", "6+", "4.9"),
];
