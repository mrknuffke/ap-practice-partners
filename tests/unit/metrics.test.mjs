import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mcqCompletionTopic } from '../../src/lib/metrics.ts';

test('mcqCompletionTopic labels a whole-unit MCQ set by its unit', () => {
	assert.equal(mcqCompletionTopic('Completed Unit 6 MCQ practice session. Score: 4/5 (80%).'), 'Unit 6');
});

test('mcqCompletionTopic keeps the topic of a topic-focused set', () => {
	assert.equal(
		mcqCompletionTopic('Completed Unit 6 (DNA replication) MCQ practice session. Score: 5/5 (100%).'),
		'Unit 6: DNA replication',
	);
});

test('mcqCompletionTopic returns null for other completion messages', () => {
	assert.equal(mcqCompletionTopic('Completed FRQ on "Cell Communication". Score: 3/4.'), null);
});
