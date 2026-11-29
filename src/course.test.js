import test from 'node:test';
import assert from 'node:assert/strict';
import { courseLessons } from './course.js';

// Manually reviewed answer key for the 30 lesson self-check questions.
// Keep this independent list so changing an option or answer index cannot
// silently change what the course considers correct.
const reviewedAnswers = [
  '我叫李。',
  '你是哪国人？',
  '这是你的书吗？',
  'Где библиотека?',
  '图书馆在北京大学的东边。',
  '九点半',
  '明天我没有课。',
  '你的电话号码是多少？',
  '八块钱一瓶。',
  '你家有几口人？',
  '北京的冬天比较冷。',
  'Я сейчас читаю.',
  '我去图书馆借书。',
  'вещь светлого цвета',
  '五月十二号',
  '我想看电影。',
  '请进！',
  '你喝茶还是喝水？',
  'Теперь уже привык(ла).',
  '我想去看看朋友。',
  '我买了两瓶水。',
  'Он простудился.',
  '你学了多长时间汉语？',
  'Позавтракай, а потом приходи.',
  '你得多锻炼锻炼了。',
  '快考试了。',
  'Папа велит мне вернуться домой.',
  '你考得好吗？',
  'Мы уже купили билеты.',
  '我要参加联欢会。'
];

test('all 30 lesson questions have a reviewed, selectable correct answer', () => {
  assert.equal(courseLessons.length, 30);
  assert.equal(reviewedAnswers.length, courseLessons.length);

  for (const [index, lesson] of courseLessons.entries()) {
    assert.ok(lesson.question.trim(), `lesson ${index + 1}: missing question`);
    assert.ok(lesson.options.length >= 2, `lesson ${index + 1}: too few options`);
    assert.ok(Number.isInteger(lesson.answer), `lesson ${index + 1}: answer must be an integer index`);
    assert.ok(lesson.answer >= 0 && lesson.answer < lesson.options.length,
      `lesson ${index + 1}: answer index is outside the options`);
    assert.equal(lesson.options[lesson.answer], reviewedAnswers[index],
      `lesson ${index + 1}: answer key does not match the reviewed correct answer`);
    assert.equal(new Set(lesson.options).size, lesson.options.length,
      `lesson ${index + 1}: duplicate answer options`);
  }
});

test('every dialogue line has a matching Russian translation', () => {
  for (const lesson of courseLessons) {
    assert.equal(lesson.translations.length, lesson.dialogue.length,
      `lesson ${lesson.n}: translation count differs from dialogue line count`);
    for (const translation of lesson.translations) {
      assert.ok(translation.trim(), `lesson ${lesson.n}: empty translation`);
    }
  }
});

test('corrected lesson translations match the Chinese dialogue content', () => {
  assert.deepEqual(courseLessons[22].translations, [
    'Как долго ты изучаешь китайский?',
    'Я изучаю китайский уже восемь месяцев.',
    'Сколько часов в день ты занимаешься?',
    'Примерно два часа.'
  ]);
  assert.deepEqual(courseLessons[25].translations, [
    'Скоро экзамен. Как ты подготовился?',
    'Я повторил два урока, ещё нужно потренировать аудирование.',
    'Не волнуйся, не торопись.',
    'Спасибо, я постараюсь.'
  ]);
  assert.deepEqual(courseLessons[26].translations, [
    'Какие у тебя планы на каникулы?',
    'Родители попросили меня вернуться домой.',
    'Когда ты уезжаешь?',
    'В следующий понедельник.'
  ]);
});
