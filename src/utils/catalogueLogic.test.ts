import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_CATALOGUE } from '../data/catalogue';
import { PROJECTS } from '../data/projects';
import {
  calculateProgress,
  filterCatalogue,
  getNextOrderForProject,
  mergeCatalogue,
  parseImportedState,
  toggleStringInList,
} from './catalogueLogic';

test('seed catalogue contains exactly 6 projects with 30 distinct references each (180 total)', () => {
  assert.equal(PROJECTS.length, 6);
  assert.equal(BASE_CATALOGUE.length, 180);

  const ids = new Set(BASE_CATALOGUE.map((c) => c.id));
  assert.equal(ids.size, 180, 'all card IDs must be unique');

  for (const project of PROJECTS) {
    const items = BASE_CATALOGUE.filter((c) => c.projectId === project.id);
    assert.equal(items.length, 30, `project ${project.id} must have 30 cards`);
    const titles = new Set(items.map((c) => c.title.en));
    assert.equal(titles.size, 30, `project ${project.id} titles must all be unique`);
  }
});

test('bundled generated reference images are never duplicated across cards', () => {
  const images = BASE_CATALOGUE.map((c) => c.bundledImage).filter(Boolean) as string[];
  assert.equal(images.length, 180, 'expected one bundled reference photo for every card');
  assert.equal(new Set(images).size, images.length, 'bundled image URLs must never duplicate');
});

test('all 12 FEP lessons are marked configurable with neutral titles', () => {
  const lessons = BASE_CATALOGUE.filter(
    (c) => c.projectId === 'FEP' && typeof c.fepLessonNumber === 'number'
  );
  assert.equal(lessons.length, 12);
  const nums = lessons.map((l) => l.fepLessonNumber).sort((a, b) => (a ?? 0) - (b ?? 0));
  assert.deepEqual(nums, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  for (const lesson of lessons) {
    assert.match(lesson.title.en, /^Lesson \d+ reference$/);
  }
});

test('mergeCatalogue applies FEP lesson overrides and admin photo overrides safely', () => {
  const merged = mergeCatalogue(
    BASE_CATALOGUE,
    {
      'wap-01': {
        title: { en: 'Updated rural village', km: 'ភូមិជនបទកែប្រែ' },
        customImageKey: 'img-wap-01',
      },
    },
    [],
    {
      1: {
        lessonNumber: 1,
        title: { en: 'Official Lesson 1: Communication', km: 'មេរៀនទី១៖ ការទំនាក់ទំនង' },
        focusNote: { en: 'Parents listening calmly', km: 'ឪពុកម្តាយស្តាប់ដោយស្ងប់' },
        customImageKey: 'img-fep-l1',
      },
    },
    {
      'img-wap-01': 'data:image/jpeg;base64,AAA',
      'img-fep-l1': 'data:image/jpeg;base64,BBB',
    }
  );

  const wap1 = merged.find((c) => c.id === 'wap-01');
  assert.equal(wap1?.title.en, 'Updated rural village');
  assert.equal(wap1?.imageSource, 'uploaded');
  assert.equal(wap1?.resolvedImage, 'data:image/jpeg;base64,AAA');

  const fepLesson1 = merged.find((c) => c.fepLessonNumber === 1);
  assert.equal(fepLesson1?.title.en, 'Official Lesson 1: Communication');
  assert.equal(fepLesson1?.lessonConfigured, true);
  assert.equal(fepLesson1?.imageSource, 'uploaded');

  // Ensure original base seed remained unmutated
  const baseWap1 = BASE_CATALOGUE.find((c) => c.id === 'wap-01');
  assert.equal(baseWap1?.title.en, 'Rural village environment');
});

test('filterCatalogue filters by project, query (EN/KH), orientation, category, and status', () => {
  const merged = mergeCatalogue(BASE_CATALOGUE, {}, [], {}, {});
  const covered = new Set(['wap-23', 'acts-11']);
  const favorites = new Set(['wap-23']);

  const wapMatches = filterCatalogue(merged, {
    projectId: 'WAP',
    query: 'hand-pump',
    category: 'ALL',
    orientation: 'ALL',
    status: 'all',
    coveredIds: covered,
    favoriteIds: favorites,
  });
  assert.ok(wapMatches.length >= 2);
  assert.ok(wapMatches.every((c) => c.projectId === 'WAP'));

  const khmerMatches = filterCatalogue(merged, {
    projectId: 'ALL',
    query: 'អណ្តូងស្នប់',
    category: 'ALL',
    orientation: 'ALL',
    status: 'all',
    coveredIds: covered,
    favoriteIds: favorites,
  });
  assert.ok(khmerMatches.length >= 1);

  const favOnly = filterCatalogue(merged, {
    projectId: 'ALL',
    query: '',
    category: 'ALL',
    orientation: 'ALL',
    status: 'favorites',
    coveredIds: covered,
    favoriteIds: favorites,
  });
  assert.deepEqual(
    favOnly.map((c) => c.id),
    ['wap-23']
  );

  const portraitOnly = filterCatalogue(merged, {
    projectId: 'ACTS',
    query: '',
    category: 'ALL',
    orientation: 'portrait',
    status: 'all',
    coveredIds: covered,
    favoriteIds: favorites,
  });
  assert.ok(portraitOnly.length > 0);
  assert.ok(portraitOnly.every((c) => c.orientation === 'portrait'));
});

test('calculateProgress computes exact counts and percentages', () => {
  const merged = mergeCatalogue(BASE_CATALOGUE, {}, [], {}, {});
  const covered = new Set(['wap-01', 'wap-02', 'wap-03', 'acts-01']);

  const wapProg = calculateProgress(merged, covered, 'WAP');
  assert.deepEqual(wapProg, { covered: 3, total: 30, percent: 10 });

  const totalProg = calculateProgress(merged, covered);
  assert.deepEqual(totalProg, { covered: 4, total: 180, percent: 2 });
});

test('toggleStringInList adds and removes cleanly', () => {
  assert.deepEqual(toggleStringInList(['a'], 'b'), ['a', 'b']);
  assert.deepEqual(toggleStringInList(['a', 'b'], 'a'), ['b']);
});

test('parseImportedState validates schema version and rejects invalid JSON', () => {
  const bad = parseImportedState('{not valid json');
  assert.equal(bad.ok, false);

  const wrongVersion = parseImportedState(JSON.stringify({ version: 99 }));
  assert.equal(wrongVersion.ok, false);

  const valid = parseImportedState(
    JSON.stringify({
      version: 1,
      language: 'km',
      coveredIds: ['wap-01', 42],
      favoriteIds: ['acts-11'],
    })
  );
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.state.language, 'km');
    assert.deepEqual(valid.state.coveredIds, ['wap-01']);
    assert.deepEqual(valid.state.favoriteIds, ['acts-11']);
  }
});

test('getNextOrderForProject increments order cleanly', () => {
  assert.equal(getNextOrderForProject(BASE_CATALOGUE, 'WAP'), 31);
});
