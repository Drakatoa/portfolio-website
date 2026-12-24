// Project slugs and links. Pure functions over lib/projects.ts data, shared by the trophy
// gallery, the case studies and the coverage tests.
import type { Project } from "./projects"

export type ProjectLink = {
  kind: "case-study" | "project" | "code" | "video" | "devpost"
  href: string
  label: string
  // Opens in a new tab (other sites, PDFs). Videos open in the page's dialog instead.
  external: boolean
}

const usable = (href?: string): href is string => !!href && href !== "#"

// Used in ?project=<slug> links and for gallery image folders.
export function projectSlug(project: Pick<Project, "title">) {
  return project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

export function caseStudyDir(project: Project) {
  return project.links.caseStudy?.match(/^\/case-studies\/([^/?#]+)/)?.[1] ?? null
}

// Same order as the carousel showed them: primary first, then code, video, devpost.
export function projectLinks(project: Project): ProjectLink[] {
  const { caseStudy, project: live, projectLabel, code, videoUrl, videoLabel, devpost } = project.links
  const links: ProjectLink[] = []
  if (usable(caseStudy)) links.push({ kind: "case-study", href: caseStudy, label: "FULL CASE STUDY", external: false })
  if (usable(live)) links.push({ kind: "project", href: live, label: projectLabel ?? "VIEW PROJECT", external: true })
  if (usable(code)) links.push({ kind: "code", href: code, label: "CODE", external: true })
  if (usable(videoUrl)) links.push({ kind: "video", href: videoUrl, label: videoLabel ?? "WATCH VIDEO", external: false })
  if (usable(devpost)) links.push({ kind: "devpost", href: devpost, label: "DEVPOST", external: true })
  return links
}
