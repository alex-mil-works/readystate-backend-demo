import { describe, expect, it } from 'vitest';
import { stringify } from 'yaml';

import { assertUniqueActivityIds, parseActivityYaml } from '../../tools/content-compiler/parse-yaml';

const winner = { id: 'b', text: 'Winner', correct: true };
const other = { id: 'a', text: 'Distractor' };

describe.each(['single_choice', 'predict_output'] as const)('%s answer key', (kind) => {
  function parse(options: Array<{ id: string; text: string; correct?: boolean }>) {
    const body = kind === 'single_choice'
      ? { prompt: 'Pick one.', options }
      : { question: 'What prints?', code: 'print(1)', choices: options };
    const source = stringify({ id: 'p01', phase: 'practice', kind, explain: 'Reason.', ...body });
    return parseActivityYaml(source, 'p01.yaml');
  }

  it('preserves the authored order and option IDs', () => {
    const options = [winner, other];
    expect(parse(options)).toMatchObject(kind === 'single_choice' ? { options } : { choices: options });
  });

  it('rejects a missing, misplaced or second correct flag', () => {
    for (const options of [
      [other, { id: 'b', text: 'Unmarked' }],
      [other, winner],
      [winner, { ...other, correct: true }],
    ]) {
      expect(() => parse(options)).toThrow(/p01.yaml.*first option/);
    }
  });

  it('rejects ambiguous option IDs', () => {
    expect(() => parse([winner, { ...other, id: winner.id }])).toThrow(/IDs must be unique/);
  });
});

describe('graded activity keys', () => {
  function parse(body: Record<string, unknown>) {
    return parseActivityYaml(stringify({ id: 'p01', phase: 'practice', explain: 'Reason.', ...body }), 'p01.yaml');
  }

  it('accepts a leading block of correct multi-select options', () => {
    expect(
      parse({
        kind: 'multi_select',
        prompt: 'Which mutate the cart?',
        options: [
          { id: 'a', text: 'push', correct: true },
          { id: 'b', text: 'sort', correct: true },
          { id: 'c', text: 'copy' },
        ],
      }),
    ).toMatchObject({ kind: 'multi_select' });
  });

  it('rejects a multi-select key that is short, split, or duplicated', () => {
    const base = [
      { id: 'a', text: 'push', correct: true },
      { id: 'b', text: 'copy' },
      { id: 'c', text: 'sort', correct: true },
    ];
    expect(() => parse({ kind: 'multi_select', prompt: 'Q', options: base })).toThrow(/leading block/);
    expect(() => parse({ kind: 'multi_select', prompt: 'Q', options: [winner, winner, other] }))
      .toThrow(/IDs must be unique/);
    expect(() =>
      parse({
        kind: 'multi_select',
        prompt: 'Q',
        options: [
          { id: 'a', text: 'only', correct: true },
          { id: 'b', text: 'no' },
          { id: 'c', text: 'nope' },
        ],
      }),
    ).toThrow(/leading block/);
  });

  it('rejects blank or unknown IDs and repeated activities in one namespace', () => {
    const task = {
      kind: 'ordering',
      prompt: 'Sort',
      items: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }],
      answerIds: ['a', 'b'],
    };
    expect(() => parse({ ...task, id: '  ' })).toThrow(/blank/);
    expect(() => parse({ ...task, answerIds: ['a', '  '] })).toThrow(/blank/);
    expect(() => parse({ ...task, answerIds: ['a', 'z'] })).toThrow(/each item id once/);
    const card = parse(task);
    expect(() => assertUniqueActivityIds([card, card], 'lesson.yaml')).toThrow(/lesson.yaml.*p01/);
  });

  it('requires a full permutation for ordering and a strict subset for select_order', () => {
    const items = [
      { id: 'a', text: 'one' },
      { id: 'b', text: 'two' },
      { id: 'c', text: 'three' },
    ];
    expect(parse({ kind: 'ordering', prompt: 'Order', items, answerIds: ['c', 'a', 'b'] })).toMatchObject({
      answerIds: ['c', 'a', 'b'],
    });
    expect(() => parse({ kind: 'ordering', prompt: 'Order', items, answerIds: ['a', 'b'] })).toThrow(
      /each item id once/,
    );
    expect(parse({ kind: 'select_order', prompt: 'Build', items, answerIds: ['b', 'a'] })).toMatchObject({
      kind: 'select_order',
    });
    expect(() => parse({ kind: 'select_order', prompt: 'Build', items, answerIds: ['a', 'b', 'c'] })).toThrow(
      /strict subset/,
    );
  });

  it('accepts listed fix_code answers and rejects a blank one', () => {
    expect(
      parse({ kind: 'fix_code', prompt: 'Replace', starter: '||', accepted: ['??'] }),
    ).toMatchObject({ accepted: ['??'] });
    expect(() => parse({ kind: 'fix_code', prompt: 'Replace', starter: '', accepted: [' '] })).toThrow(/blank/);
    expect(() => parse({ kind: 'fix_code', prompt: 'Replace', starter: '', accepted: ['??', ' ?? '] }))
      .toThrow(/unique after normalization/);
  });
});
