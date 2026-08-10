import { test, expect } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("inductor inductance prop is emitted as numeric henries", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="12mm" height="10mm">
      <inductor
        name="L1"
        inductance="10uH"
        footprint="0805"
        schX={0}
        schY={0}
      />
      <inductor
        name="L2"
        inductance={0.000022}
        footprint="0805"
        schX={4}
        schY={0}
      />
    </board>,
  )

  circuit.render()

  const inductors = circuit.db.source_component.list({
    ftype: "simple_inductor",
  }) as Array<{ name: string; inductance: number }>

  const l1 = inductors.find((i) => i.name === "L1")!
  const l2 = inductors.find((i) => i.name === "L2")!

  // "10uH" must be parsed to the numeric henry value 0.00001, not left as the
  // string "10uH". SourceSimpleInductor.inductance is typed as a number and
  // every other passive (resistor, capacitor) already emits the parsed value.
  expect(typeof l1.inductance).toBe("number")
  expect(l1.inductance).toBeCloseTo(0.00001, 12)

  // a numeric prop passes through unchanged
  expect(typeof l2.inductance).toBe("number")
  expect(l2.inductance).toBeCloseTo(0.000022, 12)

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
