"use client"

import type { ReactNode } from "react"
import { useRouter } from "next/navigation"
import { projects, type Project } from "@/lib/projects"
import { projectSlug } from "@/lib/project-pages"
import { SECRET } from "@/lib/secret"
import { CaseStudyNav } from "@/components/case-study-nav"
import { TextBox } from "./textbox"
import styles from "./study.module.css"

const studies = projects.filter((project) => project.links.caseStudy)

export function SecretStudy({ project, children }: { project: Project; children: ReactNode }) {
  const router = useRouter()
  const next = studies[(studies.indexOf(project) + 1) % studies.length]
  const onward = SECRET + next.links.caseStudy
  return (
    <div className={styles.study}>
      <a href="#main" className={styles.skip}>skip to content</a>
      <header className={styles.top}><a href={SECRET}>rajit goel</a></header>
      <CaseStudyNav title={project.title} />
      <main id="main" className={styles.content}>{children}</main>
      <footer className={styles.foot}>
        <TextBox label="Where to next" text={`that's all of it. next one's ${next.title.toLowerCase()}.`} onNext={() => router.push(onward)}>
          <a href={onward}>next one</a>
          <a href={`${SECRET}/${projectSlug(project)}`}>back to the album</a>
          <a href={`${SECRET}#stuff`}>all my stuff</a>
        </TextBox>
      </footer>
    </div>
  )
}
