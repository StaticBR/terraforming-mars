<template>
  <div class="resource-items-cont player-conflict">
    <div class="resource-item resource-item--troop">
      <div class="resource-item-stock">
        <span class="resource-icon resource-icon--troop tooltip tooltip-bottom" :data-tooltip="$t('Troops')"></span>
        <div class="resource-item-stock-count" data-test="troops">{{ data.troops }}</div>
      </div>
      <div class="resource-item-prod">
        <span class="resource-item-prod-count tooltip tooltip-bottom" data-test="troop-production" :data-tooltip="$t('Troop production')">{{ productionSign }}{{ data.troopProduction }}</span>
      </div>
    </div>
    <div class="resource-item resource-item--defense">
      <div class="resource-item-stock">
        <span class="resource-icon resource-icon--defense tooltip tooltip-bottom" :data-tooltip="$t('Defense')"></span>
        <div class="resource-item-stock-count tooltip tooltip-bottom" data-test="defense" :data-tooltip="defenseTooltip">{{ defenseText }}</div>
      </div>
    </div>
    <div class="resource-item resource-item--hostility">
      <div class="resource-item-stock">
        <span class="resource-icon resource-icon--hostility tooltip tooltip-bottom" :data-tooltip="$t('Hostility (-1 VP per 2)')"></span>
        <div class="resource-item-stock-count" data-test="hostility">{{ data.hostility }}</div>
      </div>
    </div>
    <div v-if="data.raided" class="player-conflict-note tooltip tooltip-bottom" data-test="raided" :data-tooltip="$t('Already raided this generation')">
      <span class="resource-icon resource-icon--raid"></span>
    </div>
    <div v-if="data.nextRaidAttack > 0" class="player-conflict-note tooltip tooltip-bottom" data-test="next-raid-attack" :data-tooltip="$t('Attack bonus on the next raid')">
      +{{ data.nextRaidAttack }}
    </div>
  </div>
</template>

<script lang="ts">
import {defineComponent} from 'vue';
import {PublicPlayerModel} from '@/common/models/PlayerModel';

export default defineComponent({
  name: 'PlayerConflict',
  props: {
    player: {
      type: Object as () => PublicPlayerModel,
      required: true,
    },
  },
  computed: {
    data() {
      return this.player.conflictData;
    },
    productionSign(): string {
      return this.data.troopProduction > 0 ? '+' : '';
    },
    defenseText(): string {
      const {defense, temporaryDefense} = this.data;
      const base = temporaryDefense > 0 ? `${defense} (+${temporaryDefense})` : String(defense);
      return this.player.raidDefense === defense + temporaryDefense ? base : `${base} = ${this.player.raidDefense}`;
    },
    defenseTooltip(): string {
      if (this.player.raidDefense !== this.data.defense + this.data.temporaryDefense) {
        return this.$t('Defense (+ temporary defense) = total Defense with card bonuses');
      }
      return this.data.temporaryDefense > 0 ? this.$t('Defense (+ temporary defense)') : this.$t('Defense');
    },
  },
});
</script>

<style scoped>
.player-conflict-note {
  align-self: center;
  margin-left: 10px;
  color: #e6e1e1;
  font-family: Prototype, sans-serif;
}
</style>
