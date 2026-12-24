export type Skill = { name: string; logo: string };
export type SkillGroup = { title: string; skills: Skill[] };

/** Order matters: it is the order in which the packet activates the nodes. */
export const skillGroups: SkillGroup[] = [
  {
    title: "Backend Development",
    skills: [
      { name: "Node.js", logo: "/logos/nodejs.svg" },
      { name: "Python", logo: "/logos/python.svg" },
      { name: "Java", logo: "/logos/java.svg" },
    ],
  },
  {
    title: "Databases",
    skills: [
      { name: "PostgreSQL", logo: "/logos/postgresql.svg" },
      { name: "Oracle", logo: "/logos/oracle.svg" },
    ],
  },
  {
    title: "Networking & Cybersecurity",
    skills: [
      { name: "Cisco", logo: "/logos/cisco.svg" },
      { name: "Huawei", logo: "/logos/huawei.svg" },
    ],
  },
  {
    title: "Tools & Cloud",
    skills: [
      { name: "Docker", logo: "/logos/docker.svg" },
      { name: "AWS", logo: "/logos/aws.svg" },
    ],
  },
];
