import { projects } from "@/lib/projects"
import { projectBlurbs } from "@/lib/project-blurbs"
import { projectFacts } from "@/lib/landing-projects"
import { projectLinks, projectSlug } from "@/lib/project-pages"
import { galleryManifest } from "@/lib/project-gallery"
import { SECRET } from "@/lib/secret"

// Each project is a single. The tracks are its real screens, named after something written on them.
export type Track = { name: string; src: string; alt: string }
export type Single = {
  id: string; slug: string; name: string; year: string; what: string; cover: string
  lead: string; body: string; tracks: Track[]; video?: { href: string; label: string }; links: { href: string; label: string; external: boolean }[]
}

type Entry = { id: string; name: string; what: string; cover: string; tracks: [name: string, picture: number | string, alt?: string][] }

const list: Entry[] = [
  { id: "012", name: "sonare.live", what: "rhythm game", cover: "/secret/cover-sonare.webp", tracks: [
    ["the last march on earth", 1], ["cover the next stage", 2], ["shutter chance", 5],
    ["the twintails are immaculate today", "chat.jpg", "The chat in sonare.live, with porukana saying the twintails are immaculate today."], ["back to sea", 3]] },
  { id: "003", name: "project pawkour", what: "cat parkour", cover: "/secret/cover-pawkour.webp", tracks: [
    ["start run", 1], ["subject PAW-013", 2], ["ERROR / ALERT", 3], ["click anywhere to continue...", 4], ["on the desk", 5]] },
  { id: "015", name: "catfish", what: "dating game with a scammer in it", cover: "/secret/cover-catfish.webp", tracks: [
    ["pretty tired", 5], ["let's talk on whatsapp", 1], ["make your call", 2], ["round results", 4]] },
  { id: "011", name: "utd csa shirt", what: "shirt, art by chloe tee & liz michel", cover: "/secret/cover-csa.webp", tracks: [
    ["chloe's sketch", "csa.webp", "Chloe Tee's sketch for the shirt: a tiger riding a chili oil bottle like a rocket."], ["wang", 1], ["p.f. wang's", 4], ["three colors", 3]] },
  { id: "016", name: "appeara", what: "vr survival game", cover: "/secret/cover-appeara.webp", tracks: [
    ["the look", "face.jpg", "The Appeara character's eyes, very close, looking sideways."], ["countermeasure", 3], ["first contact mk. i", 4], ["static lancer", 6], ["beam", 5]] },
  { id: "004", name: "auralis", what: "type a sound, get the sound", cover: "/secret/cover-auralis.webp", tracks: [
    ["an awesome sword slash", 3], ["999949 credits", 5], ["community library", 4], ["generate sounds", 2]] },
  { id: "014", name: "eukarya", what: "evolution game", cover: "/secret/cover-eukarya.webp", tracks: [
    ["cell", 2], ["comb jelly", 3], ["tiktaalik", 4], ["tiktaalik (on land)", 6], ["sugar glider", 7], ["jerboa", 8]] },
  { id: "007", name: "hackmate", what: "find a hackathon team", cover: "/secret/cover-hackmate.webp", tracks: [
    ["byte me", 4], ["welcome avery!", 1], ["explore users", 2], ["chats", 5]] },
  { id: "002", name: "aegis", what: "browser extension", cover: "/secret/cover-aegis.webp", tracks: [
    ["i got scammed", 3], ["92% trustability", 1], ["filling last name...", 4], ["data use log", 2]] },
  { id: "009", name: "zenz", what: "a calm place to check in", cover: "/secret/cover-zenz.webp", tracks: [
    ["exhale", 3], ["welcome back, name", 2], ["how are you feeling today", 4], ["pacifico", 1]] },
  { id: "008", name: "hometown olympics", what: "if new delhi had hosted 2024", cover: "/secret/cover-delhi.webp", tracks: [
    ["lotus + torch", 1], ["gold, silver, bronze", 2], ["border", 4], ["tickets", 3], ["other lotuses", 5]] },
  { id: "013", name: "arrestoriq", what: "10,000+ flame arrestors", cover: "/secret/cover-arrestoriq.webp", tracks: [["the poster", 1]] },
  { id: "001", name: "preface", what: "hiring, minus the cover letter", cover: "/secret/cover-preface.webp", tracks: [
    ["no copy & paste", "proof.jpg", "A notebook wireframe for Preface. In the margin: AI proof, no copy and paste."], ["on paper", 5], ["course page", 2], ["module", 3], ["candidate profile", 4]] },
  { id: "005", name: "ideate", what: "sketch an idea, get a plan", cover: "/secret/cover-ideate.webp", tracks: [
    ["if fail: handle payment failure", 5], ["ideas into worlds", 1], ["checkout flow", 3], ["investor pitch", 6]] },
  { id: "010", name: "arc", what: "fitness app", cover: "/secret/cover-arc.webp", tracks: [
    ["on paper", "arc.jpg", "Pencil wireframes for Arc on lined paper."], ["welcome back, harry", 2], ["weekly effort trends", 3], ["training partners", 4]] },
  { id: "006", name: "design for inclusion", what: "research at utd", cover: "/secret/cover-inclusion.webp", tracks: [
    ["page not found", 1], ["jordan", 2], ["journey map", 3], ["resource hub", 4], ["event feed", 5]] },
]

export const singles: Single[] = list.map(({ tracks, ...entry }) => {
  const project = projects.find((item) => item.id === entry.id)!
  const slug = projectSlug(project), pictures = galleryManifest[slug]
  const links = projectLinks(project).map(({ kind, href, label, external }) => ({ kind, href: kind === "case-study" ? SECRET + href : href, label: label.toLowerCase(), external }))
  return {
    ...entry,
    slug,
    ...projectBlurbs[entry.id],
    year: projectFacts(entry.id).year,
    video: links.find((link) => link.kind === "video"),
    links: links.filter((link) => link.kind !== "video"),
    tracks: tracks.map(([name, picture, alt = ""]) => typeof picture === "string"
      ? { name, src: `/secret/${picture}`, alt }
      : { name, src: pictures[picture - 1].src, alt: pictures[picture - 1].alt }),
  }
})
