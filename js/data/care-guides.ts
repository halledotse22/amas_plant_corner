// Ama's care guides, one per group of plants (contract section 4).
// The home page's "Plant care tips" section is built from these.
//
// A guide only exists once it is complete: title, light, water and watchOutFor
// are all required. Because careGuides is a Record over every CareGuideGroup,
// a guide cannot be left out either. To add a group, add its name to
// CareGuideGroup in types.ts and its guide here, in the same pull request.
import type { CareGuide, CareGuideGroup } from "./types";

export const careGuides: Record<CareGuideGroup, CareGuide> = {
  houseplants: {
    title: "Houseplants",
    light:
      "Bright, indirect light. A spot near a window that doesn't get direct afternoon sun is ideal.",
    water:
      "When the top 2 to 3 cm of soil feels dry, usually every 5 to 7 days.",
    watchOutFor:
      "Standing water. It causes root rot, so empty the saucer after watering.",
  },
  "succulents-cacti": {
    title: "Succulents & Cacti",
    light: "Bright, direct sunlight. A sunny windowsill is perfect.",
    water:
      "Deeply, once every 2 to 3 weeks. Let the soil dry out completely in between.",
    watchOutFor:
      "Overwatering. They store water in their leaves and stems, so soggy soil rots them.",
  },
  tropical: {
    title: "Tropical Plants",
    light: "Bright, indirect light, in a warm spot.",
    water:
      "Keep the soil lightly moist. Mist the leaves often, or stand a tray of water nearby, for humidity.",
    watchOutFor:
      "Cold draughts and air conditioning vents. Keep them well away from both.",
  },
  outdoor: {
    title: "Outdoor Plants",
    light:
      "Most like full sun to part shade. Ask Ama about a particular plant.",
    water:
      "Regularly, more often in the dry season. Water early in the morning or late in the evening, so less is lost to the heat. Feed with a general-purpose fertiliser every 4 to 6 weeks in the growing season.",
    watchOutFor:
      "Pots drying out fast in the harmattan. Check the soil every day.",
  },
};
