import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import CardRenderItemComponent from '@/client/components/card/CardRenderItemComponent.vue';
import {CardRenderItemType} from '@/common/cards/render/CardRenderItemType';

describe('CardRenderItemComponent', () => {
  it('mounts without errors', () => {
    const wrapper = shallowMount(CardRenderItemComponent, {
      ...globalConfig,
      props: {
        item: {
          is: 'item',
          type: CardRenderItemType.MEGACREDITS,
          amount: 3,
        },
      },
    });
    expect(wrapper.exists()).to.be.true;
  });

  for (const type of [CardRenderItemType.TROOP, CardRenderItemType.DEFENSE, CardRenderItemType.HOSTILITY, CardRenderItemType.RAID]) {
    it('renders ' + type, () => {
      const wrapper = shallowMount(CardRenderItemComponent, {
        ...globalConfig,
        props: {item: {is: 'item', type, amount: 2}},
      });
      expect(wrapper.findAll('.card-resource-' + type)).has.length(2);
    });
  }
});
