import { describe, expect, it } from 'vitest';
import { stringify } from 'yaml';

import { parseActivityYaml } from '../../tools/content-compiler/parse-yaml';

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
