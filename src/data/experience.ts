import { Briefcase, GraduationCap, RadioTower, Users, Waypoints, type LucideIcon } from "lucide-react";

export type Milestone = {
  label: string;
  title: string;
  org: string;
  year?: string;
  summary?: string;
  points?: string[];
  icon: LucideIcon;
};

export const milestones: Milestone[] = [
  {
    label: "Education",
    title: "M1 Network Engineer Student",
    org: "USTHB",
    summary: "Currently pursuing studies in Network Engineering.",
    icon: GraduationCap,
  },
  {
    label: "UNICEF",
    title: "IT Help Desk & Network Admin Intern",
    org: "UNICEF — Algeria Office",
    year: "2026",
    points: [
      "Maintained IT systems and office network infrastructure.",
      "Troubleshot network issues.",
      "Organized and structured the Algeria office SharePoint website.",
      "Hosted an AI workshop for non-IT profiles to support day-to-day productivity.",
      "Prepared interim handover readiness ahead of a new IT specialist.",
      "Strengthened technical communication in an international professional environment.",
    ],
    icon: Briefcase,
  },
  {
    label: "Djezzy",
    title: "Discovery Intern",
    org: "Optimum Telecom Algeria (Djezzy)",
    year: "2025",
    points: [
      "Explored internal organizational structures and departmental workflows.",
      "Gained exposure to Core IP networks, transmission systems and cybersecurity.",
      "Broadened understanding of cloud computing architectures, data warehousing and data science.",
    ],
    icon: RadioTower,
  },
  {
    label: "Huawei",
    title: "Discovery Intern — Sales Department",
    org: "Huawei Telecom Algeria Sarl",
    year: "2025",
    points: [
      "Learned about Huawei internal departments and workflows.",
      "Discovered the enterprise product ecosystem and telecom solutions.",
      "Developed foundational knowledge of computer networks.",
    ],
    icon: Waypoints,
  },
  {
    label: "Activities & Community",
    title: "Ideathons & Hackathons",
    org: "Activities & Community",
    points: [
      "Participated in competitions.",
      "Collaborated in multidisciplinary teams.",
      "Contributed to ideation, solution structuring and technical pitching.",
    ],
    icon: Users,
  },
];
