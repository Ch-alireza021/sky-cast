import {
  Shirt,
  Smile,
  Snowflake,
  Sun,
  Umbrella,
  Wind,
  type LucideIcon,
} from "lucide-react";
import type { AdviceKey } from "../model/advice";

export const adviceIcons: Record<AdviceKey, LucideIcon> = {
  umbrella: Umbrella,
  snow: Snowflake,
  sunscreen: Sun,
  coat: Shirt,
  wind: Wind,
  pleasant: Smile,
};
