import {CardName} from '@/common/cards/CardName';
import {ModuleManifest} from '@/server/cards/ModuleManifest';
import {FortifyStandardProject} from '@/server/cards/conflict/FortifyStandardProject';
import {LiberateStandardProject} from '@/server/cards/conflict/LiberateStandardProject';
import {RecruitStandardProject} from '@/server/cards/conflict/RecruitStandardProject';
import {MilitiaRecruitment} from '@/server/cards/conflict/MilitiaRecruitment';
import {MercenaryContract} from '@/server/cards/conflict/MercenaryContract';
import {Armory} from '@/server/cards/conflict/Armory';
import {BunkerNetwork} from '@/server/cards/conflict/BunkerNetwork';
import {OrbitalDefenseGrid} from '@/server/cards/conflict/OrbitalDefenseGrid';
import {PlanetaryShieldGenerator} from '@/server/cards/conflict/PlanetaryShieldGenerator';
import {WarBonds} from '@/server/cards/conflict/WarBonds';
import {EmergencyMobilization} from '@/server/cards/conflict/EmergencyMobilization';
import {Barracks} from '@/server/cards/conflict/Barracks';
import {MilitaryAcademy} from '@/server/cards/conflict/MilitaryAcademy';
import {SurgicalStrike} from '@/server/cards/conflict/SurgicalStrike';
import {CommandeerShipment} from '@/server/cards/conflict/CommandeerShipment';
import {LiberationFront} from '@/server/cards/conflict/LiberationFront';
import {SpySatellite} from '@/server/cards/conflict/SpySatellite';
import {DroneCarrier} from '@/server/cards/conflict/DroneCarrier';
import {PrivateerFleet} from '@/server/cards/conflict/PrivateerFleet';
import {NeutralityPact} from '@/server/cards/conflict/NeutralityPact';
import {BlockadeRunner} from '@/server/cards/conflict/BlockadeRunner';
import {Counterintelligence} from '@/server/cards/conflict/Counterintelligence';
import {ValkyrieSecurity} from '@/server/cards/conflict/ValkyrieSecurity';
import {BastionHoldings} from '@/server/cards/conflict/BastionHoldings';
import {CorsairLogistics} from '@/server/cards/conflict/CorsairLogistics';

export const CONFLICT_CARD_MANIFEST = new ModuleManifest({
  module: 'conflict',
  standardProjects: {
    [CardName.RECRUIT_STANDARD_PROJECT]: {Factory: RecruitStandardProject},
    [CardName.FORTIFY_STANDARD_PROJECT]: {Factory: FortifyStandardProject},
    [CardName.LIBERATE_STANDARD_PROJECT]: {Factory: LiberateStandardProject},
  },
  corporationCards: {
    [CardName.VALKYRIE_SECURITY]: {Factory: ValkyrieSecurity},
    [CardName.BASTION_HOLDINGS]: {Factory: BastionHoldings},
    [CardName.CORSAIR_LOGISTICS]: {Factory: CorsairLogistics, compatibility: 'colonies'},
  },
  projectCards: {
    [CardName.MILITIA_RECRUITMENT]: {Factory: MilitiaRecruitment},
    [CardName.MERCENARY_CONTRACT]: {Factory: MercenaryContract},
    [CardName.ARMORY]: {Factory: Armory},
    [CardName.BUNKER_NETWORK]: {Factory: BunkerNetwork},
    [CardName.ORBITAL_DEFENSE_GRID]: {Factory: OrbitalDefenseGrid},
    [CardName.PLANETARY_SHIELD_GENERATOR]: {Factory: PlanetaryShieldGenerator},
    [CardName.WAR_BONDS]: {Factory: WarBonds},
    [CardName.EMERGENCY_MOBILIZATION]: {Factory: EmergencyMobilization},
    [CardName.BARRACKS]: {Factory: Barracks},
    [CardName.MILITARY_ACADEMY]: {Factory: MilitaryAcademy},
    [CardName.SURGICAL_STRIKE]: {Factory: SurgicalStrike},
    [CardName.COMMANDEER_SHIPMENT]: {Factory: CommandeerShipment},
    [CardName.LIBERATION_FRONT]: {Factory: LiberationFront},
    [CardName.SPY_SATELLITE]: {Factory: SpySatellite},
    [CardName.DRONE_CARRIER]: {Factory: DroneCarrier, compatibility: 'venus'},
    [CardName.PRIVATEER_FLEET]: {Factory: PrivateerFleet, compatibility: 'colonies'},
    [CardName.NEUTRALITY_PACT]: {Factory: NeutralityPact},
    [CardName.BLOCKADE_RUNNER]: {Factory: BlockadeRunner, compatibility: 'colonies'},
    [CardName.COUNTERINTELLIGENCE]: {Factory: Counterintelligence},
  },
});
