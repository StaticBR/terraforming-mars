import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import PlayerConflict from '@/client/components/conflict/PlayerConflict.vue';
import {fakePublicPlayerModel} from '../testHelpers';

describe('PlayerConflict', () => {
  function render(conflictData: Partial<ReturnType<typeof fakePublicPlayerModel>['conflictData']>, raidDefense?: number) {
    conflictData = {...fakePublicPlayerModel().conflictData, ...conflictData};
    const {defense, temporaryDefense} = conflictData;
    return mount(PlayerConflict, {
      ...globalConfig,
      props: {player: fakePublicPlayerModel({conflictData, raidDefense: raidDefense ?? (defense ?? 0) + (temporaryDefense ?? 0)})},
    });
  }

  it('shows troops, production, Defense and Hostility', () => {
    const wrapper = render({troops: 3, troopProduction: 2, defense: 4, hostility: 1});
    expect(wrapper.find('[data-test="troops"]').text()).eq('3');
    expect(wrapper.find('[data-test="troop-production"]').text()).eq('+2');
    expect(wrapper.find('[data-test="defense"]').text()).eq('4');
    expect(wrapper.find('[data-test="hostility"]').text()).eq('1');
  });

  it('shows temporary defense', () => {
    const wrapper = render({defense: 4, temporaryDefense: 3});
    expect(wrapper.find('[data-test="defense"]').text()).eq('4 (+3)');
  });

  it('shows the total Defense when card bonuses add to it', () => {
    const wrapper = render({defense: 4, temporaryDefense: 3}, 10);
    expect(wrapper.find('[data-test="defense"]').text()).eq('4 (+3) = 10');
  });

  it('hides optional parts by default', () => {
    const wrapper = render({});
    expect(wrapper.find('[data-test="raided"]').exists()).is.false;
    expect(wrapper.find('[data-test="next-raid-attack"]').exists()).is.false;
  });

  it('shows the raided marker and the next raid attack', () => {
    const wrapper = render({raided: true, nextRaidAttack: 2});
    expect(wrapper.find('[data-test="raided"]').exists()).is.true;
    expect(wrapper.find('[data-test="next-raid-attack"]').text()).eq('+2');
  });
});
