import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import Colony from '@/client/components/colonies/Colony.vue';
import {ColonyName} from '@/common/colonies/ColonyName';

describe('Colony', () => {
  it('mounts without errors', () => {
    const wrapper = shallowMount(Colony, {
      ...globalConfig,
      props: {
        colony: {
          colonies: [],
          isActive: false,
          name: ColonyName.GANYMEDE,
          trackPosition: 1,
          visitors: [],
          blockades: [],
        },
      },
    });
    expect(wrapper.exists()).to.be.true;
  });

  it('shows a marker for each blockade', () => {
    const wrapper = shallowMount(Colony, {
      ...globalConfig,
      props: {
        colony: {
          colonies: ['blue'],
          isActive: true,
          name: ColonyName.GANYMEDE,
          trackPosition: 1,
          visitors: [],
          blockades: [{attacker: 'red', target: 'blue', lastGeneration: 5}],
        },
      },
    });
    expect(wrapper.findAll('[data-test="blockade"]')).has.length(1);
    expect(wrapper.find('.colony-card').attributes('data-tooltip')).contains('Until the end of generation 5: red blockades blue');
  });
});
