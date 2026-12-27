import "server-only";
import { emptyExperience, emptyProject, emptyResearch, initialContent, type Content } from "./content";

export const localFixtures: Content = {
  ...initialContent,
  projects: [
    {
      ...emptyProject("07b98af7-39e4-4826-9df5-8619b88d5192"),
      title: "Dig Once",
      summary: "A hackathon prototype for coordinating municipal utility work on shared streets.",
      stack: ["Vite", "Cloudflare Workers"],
      overview: "See planned municipal utility work on shared streets.",
      contribution: "Built the prototype as a solo hackathon entry.",
    },
    {
      ...emptyProject("07b98af7-39e4-4826-9df5-8619b88d5193"),
      title: "ASCII Video Player",
      summary: "A video player that renders video as terminal ASCII.",
      stack: ["Python"],
      category: "Tools & Extensions",
    },
  ],
  research: [{
    ...emptyResearch("07b98af7-39e4-4826-9df5-8619b88d5194"),
    title: "Omission-Based Misleading News Detection in Urdu News",
    summary: "An ongoing team final-year project on misleading omissions in Urdu news.",
  }],
  experience: [{
    ...emptyExperience("07b98af7-39e4-4826-9df5-8619b88d5195"),
    role: "Freelance",
  }],
};
