export const roleConfig = {
  admin: {
    label: "Administrator",
    greeting: "Good morning, Aisha",
    initials: "AM",
    accent: "teal",
    nav: ["Overview", "Students", "Teachers", "Parents", "Attendance", "Assignments", "Announcements", "Placements"],
  },
  teacher: {
    label: "Faculty portal",
    greeting: "Good morning, Daniel",
    initials: "DR",
    accent: "orange",
    nav: ["Overview", "My classes", "Assignments", "Attendance", "Announcements"],
  },
  student: {
    label: "Student portal",
    greeting: "Good morning, Maya",
    initials: "MS",
    accent: "blue",
    nav: ["Overview", "My courses", "Assignments", "Attendance", "Announcements", "Placements"],
  },
  parent: {
    label: "Family portal",
    greeting: "Good morning, Priya",
    initials: "PK",
    accent: "plum",
    nav: ["Overview", "Student profile", "Attendance", "Assignments", "Teachers", "Announcements", "Placements"],
  },
};

export const students = [
  { name: "Maya Singh", id: "ST-1048", className: "BSc Computer Science · Year 3", attendance: 94, status: "On track", initials: "MS" },
  { name: "Noah Williams", id: "ST-1042", className: "BA Economics · Year 2", attendance: 88, status: "On track", initials: "NW" },
  { name: "Sofia Martinez", id: "ST-1037", className: "BSc Mathematics · Year 3", attendance: 76, status: "Needs attention", initials: "SM" },
  { name: "Arjun Patel", id: "ST-1031", className: "BBA Business · Year 1", attendance: 97, status: "On track", initials: "AP" },
];

export const assignments = [
  { title: "Systems design case study", subject: "Computer Science", due: "Tomorrow", progress: 68, type: "Due soon" },
  { title: "Ethics in technology reflection", subject: "Professional Practice", due: "24 Oct", progress: 100, type: "Submitted" },
  { title: "Database normalization exercise", subject: "Data Systems", due: "28 Oct", progress: 24, type: "In progress" },
];

export const announcements = [
  { title: "Placement week registration is open", from: "Career services", time: "2 hours ago", tone: "teal" },
  { title: "Midterm timetable published", from: "Academic office", time: "Yesterday", tone: "orange" },
  { title: "Library access hours extended", from: "Student services", time: "18 Oct", tone: "blue" },
];

export const teachers = [
  { name: "Dr. Daniel Reed", subject: "Data Systems & Architecture", office: "Room 3.14", initials: "DR" },
  { name: "Prof. Lena Hoffman", subject: "Professional Practice", office: "Room 2.06", initials: "LH" },
  { name: "Dr. Omar Chen", subject: "Algorithms & Theory", office: "Room 4.02", initials: "OC" },
];
