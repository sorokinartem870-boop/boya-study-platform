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


test('lesson ids and display numbers stay aligned with the 30-lesson sequence', () => {
  for (const [index, lesson] of courseLessons.entries()) {
    const expected = String(index + 1).padStart(2, '0');
    assert.equal(lesson.id, expected, `lesson ${index + 1} has an unexpected id`);
    assert.equal(lesson.n, expected, `lesson ${index + 1} has an unexpected display number`);
    assert.ok(lesson.title.trim(), `lesson ${lesson.id} has no title`);
    assert.ok(lesson.focus.trim(), `lesson ${lesson.id} has no learning focus`);
    assert.ok(lesson.grammar.trim(), `lesson ${lesson.id} has no grammar explanation`);
  }
});

test('dialogue speaker labels alternate and all lines contain Chinese text', () => {
  const hanzi = /[\\u3400-\\u9fff]/u;
  for (const lesson of courseLessons) {
    for (const [index, line] of lesson.dialogue.entries()) {
      assert.equal(line.speaker, index % 2 === 0 ? 'A' : 'B',
        `lesson ${lesson.id} dialogue line ${index + 1} has an unexpected speaker`);
      assert.match(line.text, hanzi,
        `lesson ${lesson.id} dialogue line ${index + 1} has no Chinese characters`);
    }
  }
});

test('flashcard source ids are unique and every card has complete fields', () => {
  const cards = courseLessons.flatMap((lesson) =>
    lesson.vocabulary.map((word, index) => ({ id: `${lesson.id}-${index}`, word, lesson })),
  );
  assert.ok(cards.length >= 180, 'course should provide a substantial vocabulary deck');
  assert.equal(new Set(cards.map((card) => card.id)).size, cards.length);
  for (const card of cards) {
    assert.ok(card.word.hanzi.trim(), `card ${card.id} has no hanzi`);
    assert.ok(card.word.pinyin.trim(), `card ${card.id} has no pinyin`);
    assert.ok(card.word.meaning.trim(), `card ${card.id} has no meaning`);
    assert.ok(card.lesson.id, `card ${card.id} has no parent lesson`);
  }
});
