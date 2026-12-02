import { getLocalizedStory } from "@/src/i18n/content";
import type { LocationId, MemoryStory } from "@/src/types";

export const MEMORY_STORIES: Record<LocationId, MemoryStory> = {
  "bab-saadoun": getLocalizedStory("bab-saadoun", "en"),
  "dar-el-anbar": getLocalizedStory("dar-el-anbar", "en"),
  "birthday-sfax": getLocalizedStory("birthday-sfax", "en"),
  "casino-corniche": getLocalizedStory("casino-corniche", "en"),
};
