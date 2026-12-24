import { Building2, FolderSync, GraduationCap, PackageSearch, Truck, type LucideIcon } from "lucide-react";

export type Project = {
  number: string;
  name: string;
  category: string;
  url?: string;
  description: string;
  features?: string[];
  /** Several websites in one project. One without an address yet is announced as coming soon. */
  sites?: { name: string; about: string; url?: string }[];
  icon: LucideIcon;
};

export const projects: Project[] = [
  {
    number: "01",
    name: "Smartfind",
    category: "IoT & Edge Computing",
    description: "An IoT-based management and tracking system for smart buildings, utilizing Edge Computing.",
    features: ["IoT integration", "Smart building management", "Tracking", "Edge Computing"],
    icon: Building2,
  },
  {
    number: "02",
    name: "CycleStock", url: "https://cyclestock-prototype.vercel.app/",
    category: "Inventory Management System",
    description:
      "An inventory management platform that analyzes inventory and acquisition cycles to recommend what to purchase next and generate buying reports.",
    features: ["Inventory tracking", "Acquisition-cycle analysis", "Purchase recommendations", "Reporting"],
    icon: PackageSearch,
  },
  {
    number: "03",
    name: "DocKhazna", url: "https://dockhazna.vercel.app/",
    category: "Document Management Platform",
    description: "Centralized Web Document Workspace with Native Desktop Folder Sync & Governance.",
    icon: FolderSync,
  },
  {
    number: "04",
    name: "TransIT",
    category: "Transit Platform",
    description:
      "A platform for transitaires to collect client documents, track dossiers, and verify file format, size, and data consistency.",
    icon: Truck,
  },
  {
    number: "05",
    name: "AWS Education",
    category: "Interactive Cloud Lessons",
    description:
      "Interactive lessons that explain core AWS services with animations, narrated films, worked examples and quizzes.",
    sites: [
      { name: "IAM", about: "Identities, roles and access policies" },
      { name: "VPC", about: "Private networks, subnets and firewalls", url: "https://clf-c02-lessons.vercel.app/vpc/" },
      { name: "EC2", about: "Virtual servers, pricing and scaling", url: "https://clf-c02-lessons.vercel.app/ec2/" },
    ],
    icon: GraduationCap,
  },
];
