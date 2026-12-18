import {expect} from 'chai';
import {RULEBOOK_URLS} from '@/client/utils/WikiLinks';
import {PreferencesManager} from '@/client/utils/PreferencesManager';

describe('WikiLinks', () => {
  afterEach(() => {
    PreferencesManager.INSTANCE.set('lang', 'en');
  });

  for (const run of [
    {lang: 'en', expected: '/assets/rulebooks/conflict/en.html'},
    {lang: 'de', expected: '/assets/rulebooks/conflict/de.html'},
    {lang: 'fr', expected: '/assets/rulebooks/conflict/en.html'},
  ]) {
    it('the Red Planet Conflict rulebook follows the language ' + run.lang, () => {
      PreferencesManager.INSTANCE.set('lang', run.lang);
      expect(RULEBOOK_URLS.conflict).eq(run.expected);
    });
  }
});
