import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import HelpConflict from '@/client/components/help/HelpConflict.vue';

describe('HelpConflict', () => {
  it('mounts without errors', () => {
    const wrapper = shallowMount(HelpConflict, {
      ...globalConfig,
    });
    expect(wrapper.exists()).to.be.true;
  });
});
