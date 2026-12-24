import type { Metadata } from "next"
import { Ending } from "@/components/secret/ending"
import { Fun } from "@/components/secret/fun"
import { singles } from "@/components/secret/music"
import { Notebook } from "@/components/secret/notebook"
import { Stamps } from "@/components/secret/stamps"
import { Stuff } from "@/components/secret/stuff"

// /secret, and /secret/<project> with that project's album open.
type Props = { params: Promise<{ single?: string[] }> }

export const dynamicParams = false
export const generateStaticParams = () => [{ single: [] as string[] }, ...singles.map(({ slug }) => ({ single: [slug] }))]

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).single?.[0]
  const single = singles.find((item) => item.slug === slug)
  return single ? { title: `${single.name} - rajit goel`, description: single.lead } : {}
}

export default function Secret() {
  return (
    <main>
      <Notebook />
      <Stuff singles={singles} />
      <Stamps />
      <Fun />
      <Ending />
    </main>
  )
}
