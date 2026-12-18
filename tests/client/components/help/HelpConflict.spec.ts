import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import HelpConflict from '@/client/components/help/HelpConflict.vue';
import {HOSTILITY_PER_VP, OCCUPIED_CITY_VP, RAID_MARGINS} from '@/common/conflict/constants';

describe('HelpConflict', () => {
  it('takes its numbers from the constants', () => {
    const wrapper = mount(HelpConflict, {...globalConfig});
    const text = wrapper.text();

    expect(text).to.include(`Every ${HOSTILITY_PER_VP} Hostility cost 1 VP`);
    expect(text).to.include(`For example, ${HOSTILITY_PER_VP + 1} Hostility cost 1 VP.`);
    expect(text).to.include(`scores ${OCCUPIED_CITY_VP} VP for each city`);
    expect(wrapper.findAll('.help-conflict-raids tbody tr')).has.length(Object.keys(RAID_MARGINS).length);
  });
});
