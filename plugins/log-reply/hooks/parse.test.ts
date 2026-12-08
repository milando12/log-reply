import { describe, expect, test } from 'claude-code/testing'

import { LABELS, parse } from './parse'

describe('each label', () => {
  for (const label of LABELS) {
    test(`${label} in backticks`, () => {
      expect(parse(`\`${label}\` Some text.`)).toEqual([{ kind: 'label', label, text: 'Some text.' }])
    })
    test(`${label} in backticks with a colon`, () => {
      expect(parse(`\`${label}:\` Some text.`)).toEqual([{ kind: 'label', label, text: 'Some text.' }])
      expect(parse(`\`${label}\`: Some text.`)).toEqual([{ kind: 'label', label, text: 'Some text.' }])
    })
    test(`${label} in bold`, () => {
      expect(parse(`**${label}** Some text.`)).toEqual([{ kind: 'label', label, text: 'Some text.' }])
      expect(parse(`**${label}:** Some text.`)).toEqual([{ kind: 'label', label, text: 'Some text.' }])
      expect(parse(`**${label}**: Some text.`)).toEqual([{ kind: 'label', label, text: 'Some text.' }])
    })
    test(`${label} bare`, () => {
      expect(parse(`${label}: Some text.`)).toEqual([{ kind: 'label', label, text: 'Some text.' }])
      expect(parse(`${label} Some text.`)).toEqual([{ kind: 'label', label, text: 'Some text.' }])
    })
  }
})

test('NOT DONE is not read as DONE', () => {
  expect(parse('`NOT DONE` Tests still running.')).toEqual([
    { kind: 'label', label: 'NOT DONE', text: 'Tests still running.' },
  ])
  expect(parse('NOT DONE: tests still running.')).toEqual([
    { kind: 'label', label: 'NOT DONE', text: 'tests still running.' },
  ])
})

test('a label inside a list item', () => {
  const reply = ['Summary:', '', '- `DONE` Added the retry.', '- `RISK` The cache may go stale.'].join('\n')
  expect(parse(reply)).toEqual([
    { kind: 'plain', text: 'Summary:' },
    { kind: 'label', label: 'DONE', text: 'Added the retry.' },
    { kind: 'label', label: 'RISK', text: 'The cache may go stale.' },
  ])
  expect(parse('1. **BLOCKED**: Which branch?')).toEqual([
    { kind: 'label', label: 'BLOCKED', text: 'Which branch?' },
  ])
})

test('a label word inside a code fence is not matched', () => {
  const fenced = ['```', 'DONE', '`DONE` not a label', '```'].join('\n')
  expect(parse(fenced)).toEqual([])

  const longFence = ['````md', '```', 'DONE: inner', '```', '````'].join('\n')
  expect(parse(longFence)).toEqual([])

  const reply = ['`INFO` Here is the log:', '', '```', 'DONE', '```', '', 'That is all.'].join('\n')
  expect(parse(reply)).toEqual([
    { kind: 'label', label: 'INFO', text: 'Here is the log:\n\n```\nDONE\n```\n\nThat is all.' },
  ])
})

test('a lowercase "done" in a sentence is not matched', () => {
  expect(parse('done with the fix.')).toEqual([])
  expect(parse('Done: the fix is in.')).toEqual([])
  expect(parse('The job is DONE now.')).toEqual([])
  expect(parse('DONEX is a word.')).toEqual([])
})

test('a label at the start of a line after a non-blank line is matched', () => {
  expect(parse('The first line\nDONE on the second line.')).toEqual([
    { kind: 'plain', text: 'The first line' },
    { kind: 'label', label: 'DONE', text: 'on the second line.' },
  ])
})

test('labels on back-to-back lines give one segment each', () => {
  expect(parse('`DONE` Added the retry.\n`INFO` The API has no rate limit.')).toEqual([
    { kind: 'label', label: 'DONE', text: 'Added the retry.' },
    { kind: 'label', label: 'INFO', text: 'The API has no rate limit.' },
  ])
  expect(parse('**NOT DONE:** Tests still running.\nRISK: The cache may go stale.')).toEqual([
    { kind: 'label', label: 'NOT DONE', text: 'Tests still running.' },
    { kind: 'label', label: 'RISK', text: 'The cache may go stale.' },
  ])
})

test('a label word in the middle of a line is still not matched', () => {
  expect(parse('`DONE` Added the retry.\nThe job is DONE now.\nSee `INFO` above.')).toEqual([
    { kind: 'label', label: 'DONE', text: 'Added the retry.\nThe job is DONE now.\nSee `INFO` above.' },
  ])
  expect(parse('`DONE` Added the retry.\ndone with the fix.')).toEqual([
    { kind: 'label', label: 'DONE', text: 'Added the retry.\ndone with the fix.' },
  ])
})

test('several labels in one block', () => {
  const reply = [
    'Short intro.',
    '',
    '`BLOCKED` 1. Merge now? My pick: yes.',
    '',
    '`DONE` Added the retry to fetch.go.',
    'Tests pass.',
    '',
    '`HOW SURE` High: ran the tests.',
  ].join('\n')
  expect(parse(reply)).toEqual([
    { kind: 'plain', text: 'Short intro.' },
    { kind: 'label', label: 'BLOCKED', text: '1. Merge now? My pick: yes.' },
    { kind: 'label', label: 'DONE', text: 'Added the retry to fetch.go.\nTests pass.' },
    { kind: 'label', label: 'HOW SURE', text: 'High: ran the tests.' },
  ])
})

test('a label alone on its line takes the lines below it', () => {
  expect(parse('`NEEDS YOU`\n- Decide: merge?')).toEqual([
    { kind: 'label', label: 'NEEDS YOU', text: '- Decide: merge?' },
  ])
})

test('text with no label returns no segments', () => {
  expect(parse('Just a plain answer.\n\n- a list\n- of things')).toEqual([])
  expect(parse('')).toEqual([])
})
