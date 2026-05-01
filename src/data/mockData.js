export const mockCandidates = [
  {
    id: 1,
    name: "Sarah Jenkins",
    role: "Senior Frontend Engineer",
    score: 94,
    rank: 1,
    status: "Selected",
    skillsMatch: 98,
    expMatch: 90,
    summary: "Exceptional candidate with strong React/Vue experience. Built scalable design systems at previous role. Perfectly aligns with JD requirements for modern frontend architecture.",
    reasons: [
      "Extensive experience with React and modern ecosystem.",
      "Strong background in building accessible UI components.",
      "Demonstrated leadership in frontend architecture."
    ],
    emailDrafts: {
      selection: "Hi Sarah,\n\nWe were incredibly impressed by your background and experience with React. We would love to move forward with your application for the Senior Frontend Engineer role.\n\nBest,\nHR Team",
      rejection: "Hi Sarah,\n\nThank you for applying. While your profile is strong, we have decided to move forward with other candidates at this time.\n\nBest,\nHR Team"
    }
  },
  {
    id: 2,
    name: "Michael Chen",
    role: "Frontend Developer",
    score: 82,
    rank: 2,
    status: "Pending",
    skillsMatch: 85,
    expMatch: 75,
    summary: "Solid developer with good React skills. Lacks some of the architectural experience required for a senior role, but shows great potential and eagerness to learn.",
    reasons: [
      "Good foundational React knowledge.",
      "Strong problem-solving skills demonstrated in portfolio.",
      "Missing some experience in large-scale state management."
    ],
    emailDrafts: {
      selection: "Hi Michael,\n\nWe enjoyed reviewing your profile and would like to schedule an initial chat for the Frontend Developer position.\n\nBest,\nHR Team",
      rejection: "Hi Michael,\n\nThank you for applying. We are currently looking for someone with more experience in large-scale applications.\n\nBest,\nHR Team"
    }
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    role: "UI Engineer",
    score: 65,
    rank: 3,
    status: "Rejected",
    skillsMatch: 60,
    expMatch: 70,
    summary: "Primarily focused on UI design rather than frontend engineering. Missing core requirements like advanced state management and API integration.",
    reasons: [
      "Strong design portfolio, weak engineering background.",
      "Limited experience with React ecosystem.",
      "No experience with state management libraries."
    ],
    emailDrafts: {
      selection: "Hi Emily,\n\nWe would like to invite you for an interview.\n\nBest,\nHR Team",
      rejection: "Hi Emily,\n\nThank you for your interest in the UI Engineer role. After careful consideration, we have decided to pursue candidates whose skills more closely align with our current engineering needs.\n\nBest,\nHR Team"
    }
  },
  {
    id: 4,
    name: "David Kim",
    role: "React Developer",
    score: 88,
    rank: 4,
    status: "Pending",
    skillsMatch: 90,
    expMatch: 85,
    summary: "Very capable React developer with a strong focus on performance optimization. Good fit for the team's current needs.",
    reasons: [
      "Excellent understanding of React performance.",
      "Good experience with modern CSS frameworks.",
      "Strong communication skills."
    ],
    emailDrafts: {
      selection: "Hi David,\n\nWe were impressed by your focus on performance and would love to discuss the React Developer role with you.\n\nBest,\nHR Team",
      rejection: "Hi David,\n\nThank you for applying. We have decided to move forward with other candidates.\n\nBest,\nHR Team"
    }
  }
];

export const mockJobDescription = {
  text: "We are looking for a Senior Frontend Engineer to join our core team. You will be responsible for architecting and building modern web applications using React, Vite, and Tailwind CSS. \n\nRequirements:\n- 5+ years of experience with React\n- Strong understanding of modern CSS and responsive design\n- Experience with state management (Zustand/Redux)\n- Passion for creating beautiful, accessible user interfaces",
  parsed: {
    role: "Senior Frontend Engineer",
    skills: ["React", "Vite", "Tailwind CSS", "Zustand", "Redux", "Responsive Design"],
    experience: "5+ years"
  }
};

export const mockStats = {
  total: 142,
  selected: 12,
  rejected: 85,
  pending: 45
};
