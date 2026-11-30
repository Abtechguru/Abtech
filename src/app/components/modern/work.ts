import { Binary, GraduationCap, Sigma } from "lucide-react";

export const github = "https://github.com/Abtechguru";

export const caseStudies = [
  {
    slug: "mentor-mentee",
    title: "Mentor–Mentee",
    category: "Full-stack application · Applied AI",
    description: "A learning platform that connects mentorship, coursework and AI coding guidance.",
    repository: "Mentor-mentee",
    icon: GraduationCap,
    tech: ["Node.js", "Express", "EJS", "Supabase", "Gemini"],
    problem: "Coding mentorship involves more than answering questions. Learners need assignments and feedback, and mentors need a way to see how students are progressing.",
    approach: "The app groups coursework into stages and gives learners and mentors different dashboard views. Express endpoints connect assignment, submission, grading, scheduling and messaging workflows to data stored in Supabase.",
    result: "The repository contains a single application for coursework, project submissions and mentor feedback. It also includes a Gemini coding assistant configured to start with hints and examples, with behavior that varies by dashboard role.",
    steps: ["Assign coursework", "Submit work", "Review and grade"],
  },
  {
    slug: "nigeria-cultural-explorer",
    title: "Nigeria Cultural Explorer",
    category: "Interactive web experience",
    description: "A browser-based introduction to Nigerian cultures through a video-led journey.",
    repository: "9ja_ai",
    liveUrl: "https://9ja-ai.vercel.app",
    icon: Binary,
    tech: ["HTML", "CSS", "JavaScript", "HTML5 video"],
    problem: "Give visitors an approachable way to explore introductory material about Nigeria’s cultures in the browser.",
    approach: "The page pairs short cultural write-ups with video playback and journey controls. It uses browser-native media playback and JavaScript to connect the controls with the experience.",
    result: "The published page contains sections on Yoruba, Hausa and Igbo culture and exposes controls for restarting the journey and muting audio.",
    steps: ["Explore a culture", "Watch and read", "Restart the journey"],
  },
  {
    slug: "scientific-calculator",
    title: "Scientific Calculator",
    category: "Education tool",
    description: "A responsive calculator for arithmetic, trigonometry, logarithms, powers and roots.",
    repository: "Abtech-Scientific-Calculator",
    liveUrl: "https://abtech-scientific-calculator.vercel.app",
    icon: Sigma,
    tech: ["HTML", "CSS", "JavaScript"],
    problem: "Make common scientific calculations available through a browser interface suited to everyday study.",
    approach: "The interface groups ordinary arithmetic and scientific functions on one responsive keypad. The project uses HTML for its controls, CSS for layout and JavaScript for calculations.",
    result: "The published calculator offers arithmetic alongside trigonometry, logarithms, powers and roots in a single tool.",
    steps: ["Enter a value", "Choose a function", "Read the result"],
  },
];

export type CaseStudy = (typeof caseStudies)[number];
