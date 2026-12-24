// Short write-ups for the trophy gallery: one bold line, then a few sentences.
// The full descriptions stay in lib/projects.ts.
type Blurb = { lead: string; body: string }

export const projectBlurbs: Record<string, Blurb> = {
  // Sonare
  "012": { lead: "A rhythm game you play with your hands.", body: "Draw shapes with a mouse or your bare hands to perform the lyrics in time, while a 3D character sings along. Made for the Magical Mirai 2026 programming contest. It all runs in the browser, hand tracking included." },
  // Pawkour
  "003": { lead: "You're a cat, and you're breaking out of a secret lab.", body: "Run, jump, dash and wall-run through a low-poly lab, with music that picks up as you do. Made in Unity with a team. The movement and camera are custom C#." },
  // Appeara
  "016": { lead: "Describe a weapon, then fight with it.", body: "A VR survival game on a besieged space station. Say or sketch a weapon and the game builds it, within a balance budget. I made the weapon pipeline, the enemy AI that counters each weapon, and the audio." },
  // Aegis
  "002": { lead: "A browser extension that tells you which sites to trust.", body: "It scores sites from real reviews, lets people report threats that scanners miss, and only autofills sensitive data on sites you trust. Plain JavaScript, under 500KB." },
  // Preface
  "001": { lead: "What if you proved your skills instead of writing a cover letter?", body: "Applicants take role-specific courses and earn certificates. Employers see how they did on technical skills, soft skills and values. A capstone with Fisher Investments. I built the Figma prototypes and React components." },
  // Auralis
  "004": { lead: "Type a sound, get the sound effect.", body: "AudioLDM turns your prompt into audio, and Gemini sharpens the prompt first. I built the Next.js frontend and the Flask backend. There's also a public library for sharing what you make." },
  // Ideate
  "005": { lead: "Sketch an idea, get a plan.", body: "Draw on the whiteboard and NVIDIA Nemotron turns it into flowcharts, a business pitch, a competitive analysis and a 90-day roadmap. I built the whiteboard and the APIs behind it." },
  // ArrestorIQ
  "013": { lead: "10,000+ flame arrestor configurations in one app.", body: "A capstone for Emerson that puts test data, simulations and parts lists in one desktop and mobile app. It works offline, and search runs about 5x faster than their internal tool." },
  // Eukarya
  "014": { lead: "Evolve from a single cell to something that walks on land.", body: "A Unity evolution game in six stages, from 2D cells to full 3D, including the moment you breach the water's surface. I built the camera, the UI and the audio." },
  // Design for Inclusion
  "006": { lead: "28% of nonbinary students at UTD don't feel they belong.", body: "I interviewed students to find out why. Help spread by word of mouth, and policies weren't enforced. I proposed a resource hub, anonymous reporting and an inclusive event feed, and presented it to UTD faculty and administration." },
  // HackMate
  "007": { lead: "Find your team for the next hackathon.", body: "A web app for meeting other hackers and forming groups. I built the React frontend: navigation, group management and contact forms, all hooked up to the backend." },
  // Catfish
  "015": { lead: "A dating game that teaches you to spot a scammer.", body: "You chat with three matches at once: a friend on their phone, a bot and a romance scammer. A game takes five minutes. I built the full stack, the game server and the AI personas." },
  // Hometown Olympics
  "008": { lead: "What if New Delhi had hosted the 2024 Olympics?", body: "The logo merges a lotus, India's national flower, with the Olympic torch. The rest of the identity draws on Mughal architecture, street markets, Diwali and Holi, in saffron, maroon, gold and purple." },
  // Zenz
  "009": { lead: "A calm place to check in with yourself.", body: "A mental health app with guided meditation, journaling, mood tracking and AI support. The look is built on lotus imagery and soft blue, pink and beige." },
  // Arc
  "010": { lead: "A fitness app that looks at effort, not just reps.", body: "Arc reads your workout data for effort quality, near-failure moments and recovery. Wearables guide your form as you go, and you can share your progress." },
  // UTD CSA
  "011": { lead: "A tiger riding a Lao Gan Ma rocket.", body: "The 2025-2026 shirt for UTD's Chinese Student Association, starring Wang the tiger, with a P.F. Wang's emblem on the front. Chloe Tee and Liz Michel made the art with me. I did the layout, type and composition." },
}
