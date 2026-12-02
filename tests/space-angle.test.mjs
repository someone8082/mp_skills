import {test} from 'node:test'
import assert from 'node:assert/strict'
import {solveSpec} from '../solver-lab/scripts/solve-lib.mjs'

test('空间角：非直角二面角由半平面决定，与法向翻转无关', () => {
  for (const sign of [1, -1]) {
    const givens = {
      kind: 'dihedral',
      plane1: { point: [0, 0, 0], normal: [0, 0, 1] },
      plane2: { point: [0, 0, 0], normal: [0, sign * Math.sqrt(3) / 2, -sign / 2] },
    }
    const solve = extra => solveSpec({domain:'geometry', task:'geometry.space-angle', givens:{...givens, ...extra}})
    assert.equal(solve({}).ok, false)
    for (const side of [1, -1]) {
      const result = solve({halfPlanePoint1:[2,1,0], halfPlanePoint2:[3,side/2,side*Math.sqrt(3)/2]})
      assert.ok(result.ok)
      assert.ok(Math.abs(result.answer.angleDeg - (side === 1 ? 60 : 120)) < 1e-9)
    }
    for (const point of [[1,0,0], [1,1,1]]) {
      assert.equal(solve({halfPlanePoint1:point, halfPlanePoint2:[0,1,Math.sqrt(3)]}).ok, false)
    }
  }
})
