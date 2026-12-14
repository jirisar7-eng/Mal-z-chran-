import type { ReactElement } from "react";
import type { DecisionIconKey } from "../../data/learning185";
import DecisionTopicIcon from "./DecisionTopicIcon";
import {
  IconBook, IconCalm, IconCard, IconFamily, IconGear, IconHealth,
  IconHelp, IconHome, IconKey, IconLeaf, IconLock, IconMic,
  IconMobile, IconMusic, IconPalette, IconPerson, IconPhone,
  IconPin, IconPrint, IconRobot, IconRocket, IconShield,
  IconSound, IconSpeak, IconStar, IconTarget,
} from "../MenuIcons";

const ICONS: Record<DecisionIconKey, (p: { size?: number }) => ReactElement> = {
  health: IconHealth,
  shield: IconShield,
  home: IconHome,
  leaf: IconLeaf,
  person: IconPerson,
  lock: IconLock,
  phone: IconPhone,
  calm: IconCalm,
  target: IconTarget,
  book: IconBook,
  star: IconStar,
  family: IconFamily,
  key: IconKey,
  pin: IconPin,
  mobile: IconMobile,
  robot: IconRobot,
  sound: IconSound,
  help: IconHelp,
  print: IconPrint,
  card: IconCard,
  rocket: IconRocket,
  gear: IconGear,
  palette: IconPalette,
  music: IconMusic,
  mic: IconMic,
  speak: IconSpeak,
};

/** Ikona situace rozhodovacího příběhu (1.18.24). */
export default function DecisionIcon({
  icon,
  id,
  size = 40,
}: {
  icon: DecisionIconKey;
  id?: string;
  size?: number;
}) {
  if (id) return <DecisionTopicIcon id={id} size={size} />;
  const Cmp = ICONS[icon] ?? IconBook;
  return <Cmp size={size} />;
}
