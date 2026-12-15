import type { BaseIssue, BaseSchema, InferOutput } from 'valibot';
import { parse as parseYaml } from 'yaml';

import { parseOrThrow } from '../../src/content/parse-or-throw.js';
import { type Activity, ActivitySchema } from '../../src/content/schemas/activity.js';
import { assertYamlQuotes } from './lint-yaml-quotes.js';

/** Parse and validate one activity YAML file. */
export function parseActivityYaml(source: string, sourcePath: string): Activity {
  assertYamlQuotes(source, sourcePath);
  const doc = parseYaml(source);
  return parseOrThrow(ActivitySchema, doc, sourcePath);
}

/** Activity IDs become player keys within one lesson or one pool. */
export function assertUniqueActivityIds(activities: readonly Activity[], sourcePath: string): void {
  const seen = new Set<string>();
  for (const activity of activities) {
    if (seen.has(activity.id)) {
      throw new Error(`${sourcePath}: duplicate activity id "${activity.id}"`);
    }
    seen.add(activity.id);
  }
}

/** Parse and validate a lesson/unit (or other) YAML manifest. */
export function parseManifestYaml<TSchema extends BaseSchema<unknown, unknown, BaseIssue<unknown>>>(
  source: string,
  schema: TSchema,
  sourcePath: string,
): InferOutput<TSchema> {
  assertYamlQuotes(source, sourcePath);
  const doc = parseYaml(source);
  return parseOrThrow(schema, doc, sourcePath);
}
