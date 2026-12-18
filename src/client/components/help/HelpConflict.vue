<template>
  <div class="help-conflict-container">
    <p><a :href="RULEBOOK_URLS.conflict" target="_blank" v-i18n>Read the illustrated rulebook</a></p>

    <h3 v-i18n>Troops and Defense</h3>
    <ul>
      <li v-i18n>Troops are a stock you spend on raids. Your troop production adds to it every production phase.</li>
      <li v-i18n="[MAX_DEFENSE]">Defense is a track from 0 to ${0}. It is never spent.</li>
      <li v-i18n>Recruit: increase your troop production 1 step.</li>
      <li v-i18n>Fortify: increase your Defense 1 step.</li>
    </ul>

    <h3 v-i18n>How a raid runs</h3>
    <ol>
      <li v-i18n>Choose an opponent and a type of raid. Then commit at least 1 troop.</li>
      <li v-i18n>Your Attack is the troops you commit plus bonuses from cards.</li>
      <li v-i18n>Their Defense is their Defense track plus temporary defense plus bonuses from cards. For Occupy and Liberate, add 1 if the city touches another tile of the defender.</li>
      <li v-i18n>The defender may then stop the raid by losing exactly as many of their own troops as that takes, or let it happen.</li>
      <li v-i18n>The raid succeeds if your Attack beats their Defense by the margin of its type. A tie goes to the defender. A failed raid has no effect.</li>
      <li v-i18n>All committed troops are lost, whether the raid succeeds or not.</li>
    </ol>
    <p v-i18n>Only raids you could win are offered.</p>

    <h3 v-i18n>Types of raid</h3>
    <table class="help-conflict-raids">
      <thead>
        <tr>
          <th v-i18n>Raid</th>
          <th v-i18n>Margin</th>
          <th v-i18n>Effect</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td v-i18n>Plunder</td>
          <td>{{ margin('plunder') }}</td>
          <td>
            <span v-i18n>Steal one of:</span>
            <span v-for="loot in PLUNDER_LOOT" :key="loot.resource" class="help-conflict-loot" v-html="lootHtml(loot)"></span>
          </td>
        </tr>
        <tr>
          <td v-i18n>Seize</td>
          <td>{{ margin('seize') }}</td>
          <td v-i18n="[...SEIZE_LIMITS.values()]">Move ${0} animal, or up to ${1} microbes or ${2} floaters, from one of their cards to a matching card of yours.</td>
        </tr>
        <tr>
          <td v-i18n>Sabotage production</td>
          <td>{{ margin('sabotage') }}</td>
          <td v-i18n="[SABOTAGE_GAIN]">They lose 1 production of one type, not M€. You gain ${0} of that resource.</td>
        </tr>
        <tr>
          <td v-i18n>Espionage</td>
          <td>{{ margin('espionage') }}</td>
          <td v-i18n="[ESPIONAGE_CARDS]">Look at ${0} random cards from their hand, keep 1 and return the other. If they have only 1 card, take it.</td>
        </tr>
        <tr>
          <td v-i18n>Blockade</td>
          <td>{{ margin('blockade') }}</td>
          <td v-i18n>Colonies only. At once, and without a trade fleet, gain the trade income of one colony tile and their colony bonuses there. Its track marker then drops as after a trade. You keep receiving their colony bonuses there until the end of the next generation.</td>
        </tr>
        <tr>
          <td v-i18n>Occupy</td>
          <td>{{ margin('occupy') }}</td>
          <td v-i18n>Place your marker on one of their cities on Mars. 1 M€ production moves from them to you.</td>
        </tr>
        <tr>
          <td v-i18n>Liberate</td>
          <td>{{ margin('liberate') }}</td>
          <td v-i18n>Remove an occupier's marker from your own city.</td>
        </tr>
      </tbody>
    </table>
    <p v-i18n>The margin is how far your Attack must exceed their Defense.</p>

    <h3 v-i18n>After a successful raid</h3>
    <ul>
      <li v-i18n="[RAID_HOSTILITY]">The attacker gains ${0} Hostility.</li>
      <li v-i18n>The target can't be raided again this generation.</li>
    </ul>

    <h3 v-i18n>Hostility</h3>
    <ul>
      <li v-i18n="[HOSTILITY_PER_VP]">Every ${0} Hostility cost 1 VP at the end of the game. An odd one costs nothing.</li>
      <li v-i18n="[HOSTILITY_PER_VP + 1]">For example, ${0} Hostility cost 1 VP.</li>
      <li v-i18n>Retaliation: the attacker gains no Hostility if the target has more Hostility than they do.</li>
      <li v-i18n>Hostility is never removed.</li>
    </ul>

    <h3 v-i18n>Occupied cities</h3>
    <ul>
      <li v-i18n>The owner keeps the tile, its points, and its value for milestones and awards.</li>
      <li v-i18n="[OCCUPIED_CITY_VP]">The occupier scores ${0} VP for each city they hold at the end of the game.</li>
      <li v-i18n>A city has at most one marker.</li>
    </ul>

    <h3 v-i18n>Liberating a city</h3>
    <p v-i18n>You can free one of your occupied cities in two ways:</p>
    <ul>
      <li v-i18n>Pay for the Liberate standard project.</li>
      <li v-i18n="[margin('liberate')]">Raid the occupier with Liberate. Its margin is ${0}.</li>
    </ul>
    <p v-i18n>Either way the marker is removed. You gain 1 M€ production, and the occupier loses 1 if they can.</p>
    <p v-i18n>A Liberate raid works even if the occupier was raided this generation. It gives no Hostility.</p>
  </div>
</template>

<script setup lang="ts">
import {
  ESPIONAGE_CARDS,
  HOSTILITY_PER_VP,
  MAX_DEFENSE,
  OCCUPIED_CITY_VP,
  PLUNDER_LOOT,
  RAID_HOSTILITY,
  RAID_MARGINS,
  RaidLoot,
  SABOTAGE_GAIN,
  SEIZE_LIMITS,
} from '@/common/conflict/constants';
import {RaidType} from '@/common/conflict/RaidType';
import {renderIcons} from '@/client/markdown/markdown';
import {RULEBOOK_URLS} from '@/client/utils/WikiLinks';

function margin(type: RaidType): number {
  return RAID_MARGINS[type];
}

function lootHtml(loot: RaidLoot): string {
  return renderIcons(`${loot.amount}:r:${loot.resource}:`);
}
</script>
