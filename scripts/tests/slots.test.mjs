import assert from "node:assert/strict"
import test from "node:test"
import { projects } from "../../lib/projects.ts"
import { projectBlurbs } from "../../lib/project-blurbs.ts"
import { galleryOrder, neighbour, swapToStage } from "../../lib/trophies/slots.ts"

test("the featured five lead and nothing is lost", () => {
  const ids = galleryOrder(projects).map((project) => project.id)
  assert.deepEqual(ids.slice(0, 5), ["012", "003", "016", "002", "001"])
  assert.deepEqual([...ids].sort(), projects.map((project) => project.id).sort())
})

test("a swap trades places and leaves the other slots alone", () => {
  assert.deepEqual(swapToStage(["a", "b", "c", "d"], "c"), ["c", "b", "a", "d"])
  const same = ["a", "b"]
  assert.equal(swapToStage(same, "a"), same)
  assert.equal(swapToStage(same, "nope"), same)
})

test("previous and next wrap around", () => {
  assert.equal(neighbour(["a", "b", "c"], "c", 1), "a")
  assert.equal(neighbour(["a", "b", "c"], "a", -1), "c")
  assert.equal(neighbour(["a"], "a", 1), "a")
})

test("every project has a short write-up", () => {
  for (const project of projects) {
    const { lead, body } = projectBlurbs[project.id]
    assert.ok(lead && body.split(" ").length <= 45, `${project.title}: ${body.split(" ").length} words`)
  }
})
