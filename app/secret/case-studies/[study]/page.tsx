import type { Metadata } from "next"
import { projects } from "@/lib/projects"
import { caseStudyDir } from "@/lib/project-pages"

// The same case studies as /case-studies. The shell notices it's under /secret and dresses them to match.
const studies = {
  aegis: () => import("@/app/case-studies/aegis/page"),
  arc: () => import("@/app/case-studies/arc/page"),
  "delhi-olympics": () => import("@/app/case-studies/delhi-olympics/page"),
  inclusion: () => import("@/app/case-studies/inclusion/page"),
  preface: () => import("@/app/case-studies/preface/page"),
  "utd-csa": () => import("@/app/case-studies/utd-csa/page"),
  zenz: () => import("@/app/case-studies/zenz/page"),
}

type Props = { params: Promise<{ study: string }> }

export const dynamicParams = false
export const generateStaticParams = () => Object.keys(studies).map((study) => ({ study }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { study } = await params
  const project = projects.find((item) => caseStudyDir(item) === study)
  return { title: `${project?.title.toLowerCase()} - rajit goel` }
}

export default async function SecretCaseStudy({ params }: Props) {
  const { study } = await params
  const { default: Study } = await studies[study as keyof typeof studies]()
  return <Study />
}
