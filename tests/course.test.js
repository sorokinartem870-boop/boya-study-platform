import test from 'node:test';
import assert from 'node:assert/strict';
import { courseLessons } from '../src/course.js';

test('course contains all 30 lessons with unique stable ids', () => {
  assert.equal(courseLessons.length, 30);
  assert.equal(new Set(courseLessons.map((lesson) => lesson.id)).size, 30);
});

test('every lesson has complete dialogue translations', () => {
  for (const lesson of courseLessons) {
    assert.ok(lesson.dialogue.length > 0, `lesson ${lesson.id} has no dialogue`);
    assert.equal(
      lesson.translations.length,
      lesson.dialogue.length,
      `lesson ${lesson.id} translation count differs from dialogue count`,
    );
    for (const [index, line] of lesson.dialogue.entries()) {
      assert.ok(line.text.trim(), `lesson ${lesson.id} dialogue line ${index + 1} is empty`);
      assert.ok(lesson.translations[index].trim(), `lesson ${lesson.id} translation ${index + 1} is empty`);
    }
  }
});

test('every lesson has valid vocabulary and a usable self-check question', () => {
  for (const lesson of courseLessons) {
    assert.ok(lesson.vocabulary.length > 0, `lesson ${lesson.id} has no vocabulary`);
    for (const word of lesson.vocabulary) {
      assert.ok(word.hanzi.trim(), `lesson ${lesson.id} has an empty Chinese word`);
      assert.ok(word.pinyin.trim(), `lesson ${lesson.id} has missing pinyin`);
      assert.ok(word.meaning.trim(), `lesson ${lesson.id} has a missing translation`);
    }
    assert.ok(lesson.question.trim(), `lesson ${lesson.id} has no question`);
    assert.ok(lesson.options.length >= 2, `lesson ${lesson.id} has too few answers`);
    assert.ok(
      Number.isInteger(lesson.answer) && lesson.answer >= 0 && lesson.answer < lesson.options.length,
      `lesson ${lesson.id} has an invalid correct-answer index`,
    );
    assert.ok(lesson.options.every((option) => option.trim()), `lesson ${lesson.id} has an empty answer option`);
  }
});
