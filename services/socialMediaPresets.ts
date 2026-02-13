import { CleaningRecommendation } from './cleaningAnalysis';
import { CommunityPost } from './community';
import { LIFESTYLE_MODES } from './lifestyleModes';

export type SocialPlatform = 'instagram' | 'tiktok' | 'facebook' | 'twitter';

export interface PlatformPreset {
  id: SocialPlatform;
  name: string;
  icon: string;
  aspectRatio: number;
  width: number;
  height: number;
  color: string;
  description: string;
}

export const PLATFORM_PRESETS: Record<SocialPlatform, PlatformPreset> = {
  instagram: {
    id: 'instagram',
    name: 'Instagram Stories',
    icon: 'photo-camera',
    aspectRatio: 9 / 16,
    width: 1080,
    height: 1920,
    color: '#E4405F',
    description: 'Full-screen vertical story (9:16)',
  },
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    icon: 'video-library',
    aspectRatio: 9 / 16,
    width: 1080,
    height: 1920,
    color: '#000000',
    description: 'Vertical video format (9:16)',
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    icon: 'thumb-up',
    aspectRatio: 4 / 5,
    width: 1080,
    height: 1350,
    color: '#1877F2',
    description: 'Optimal feed post (4:5)',
  },
  twitter: {
    id: 'twitter',
    name: 'Twitter',
    icon: 'chat-bubble',
    aspectRatio: 16 / 9,
    width: 1200,
    height: 675,
    color: '#1DA1F2',
    description: 'Landscape format (16:9)',
  },
};

export interface HashtagSet {
  primary: string[];
  category: string[];
  method: string[];
  trending: string[];
}

export function generateHashtags(recommendation: CleaningRecommendation): HashtagSet {
  const primary = ['#CleanScan', '#CleaningTips', '#BeforeAndAfter'];

  // Category-specific hashtags
  const categoryHashtags: Record<string, string[]> = {
    household: ['#HomeCleaning', '#HouseholdTips', '#CleanHome'],
    vehicle: ['#CarCleaning', '#AutoDetailing', '#CarCare'],
    outdoor: ['#OutdoorCleaning', '#PowerWashing', '#ExteriorCleaning'],
    appliance: ['#ApplianceCare', '#KitchenCleaning', '#ApplianceMaintenance'],
    fabric: ['#FabricCare', '#StainRemoval', '#LaundryTips'],
    electronics: ['#TechCleaning', '#ElectronicsCare', '#GadgetMaintenance'],
  };

  // Material-specific hashtags
  const materialHashtags: Record<string, string[]> = {
    wood: ['#WoodCare', '#WoodMaintenance'],
    metal: ['#MetalPolishing', '#MetalCare'],
    glass: ['#GlassCleaning', '#SparklingClean'],
    plastic: ['#PlasticCare'],
    fabric: ['#FabricCleaning', '#TextileCare'],
    ceramic: ['#CeramicCare'],
    leather: ['#LeatherCare', '#LeatherMaintenance'],
    stone: ['#StoneCleaning', '#StoneRestoration'],
  };

  // Method-specific hashtags
  const methodTags: string[] = [];
  const steps = recommendation.cleaningSteps;
  
  if (steps.some(s => s.step.toLowerCase().includes('vinegar') || s.step.toLowerCase().includes('baking soda'))) {
    methodTags.push('#NaturalCleaning', '#EcoFriendly', '#GreenCleaning');
  }
  if (steps.some(s => s.step.toLowerCase().includes('steam'))) {
    methodTags.push('#SteamCleaning');
  }
  if (steps.some(s => s.step.toLowerCase().includes('polish'))) {
    methodTags.push('#Polishing', '#ShineOn');
  }
  if (steps.some(s => s.step.toLowerCase().includes('disinfect'))) {
    methodTags.push('#Disinfecting', '#Sanitizing');
  }
  
  // Trending/general
  const trending = [
    '#CleaningHacks',
    '#CleanTok',
    '#SatisfyingClean',
    '#CleaningMotivation',
    '#OrganizedLife',
  ];

  return {
    primary,
    category: categoryHashtags[recommendation.category] || [],
    method: methodTags,
    trending,
  };
}

export function formatHashtagsForPlatform(
  hashtags: HashtagSet,
  platform: SocialPlatform,
  maxHashtags: number = 10
): string {
  // Combine all hashtags
  const allTags = [
    ...hashtags.primary,
    ...hashtags.category.slice(0, 2),
    ...hashtags.method.slice(0, 2),
    ...hashtags.trending.slice(0, 3),
  ];

  // Platform-specific limits
  const platformLimits: Record<SocialPlatform, number> = {
    instagram: 30,
    tiktok: 12,
    facebook: 10,
    twitter: 5,
  };

  const limit = Math.min(maxHashtags, platformLimits[platform]);
  const selectedTags = allTags.slice(0, limit);

  // Platform-specific formatting
  if (platform === 'twitter') {
    return selectedTags.join(' ');
  }

  return selectedTags.join(' ');
}

export function generateCaption(
  itemName: string,
  recommendation: CleaningRecommendation,
  platform: SocialPlatform
): string {
  const costSaved = recommendation.estimatedCost.max;
  const timeEstimate = recommendation.timeEstimate.max;

  const captions: Record<SocialPlatform, string> = {
    instagram: `✨ ${itemName} Transformation!\n\nCleaned with expert guidance from CleanScan 🧽\n💰 Saved $${costSaved} doing it myself\n⏱️ Done in ${timeEstimate} minutes\n\n${recommendation.whyItWorks.slice(0, 100)}...\n\nSwipe to see the results! 👉`,
    
    tiktok: `Before & After: ${itemName} 🤩\n\nUsed CleanScan app for expert cleaning tips!\n\n💸 Saved: $${costSaved}\n⏰ Time: ${timeEstimate}min\n\n${recommendation.dangerLevel === 'low' ? '✅ Easy & Safe!' : '⚠️ Follow safety tips!'}`,
    
    facebook: `Amazing ${itemName} cleaning results! 🎉\n\nI used the CleanScan app to get professional cleaning guidance. Here's what I learned:\n\n${recommendation.whyItWorks.slice(0, 150)}...\n\nTotal cost: $${recommendation.estimatedCost.min}-$${costSaved}\nTime spent: ${recommendation.timeEstimate.min}-${timeEstimate} minutes\n\nCheck out the before & after photos below!`,
    
    twitter: `Transformed my ${itemName} with @CleanScanApp! 🧼✨\n\n💰 Saved $${costSaved}\n⏱️ ${timeEstimate} min\n\nBefore ➡️ After`,
  };

  return captions[platform];
}

export interface ShareContent {
  caption: string;
  hashtags: string;
  platform: PlatformPreset;
  fullText: string;
}

export function generateShareContent(
  itemName: string,
  recommendation: CleaningRecommendation,
  platform: SocialPlatform
): ShareContent {
  const preset = PLATFORM_PRESETS[platform];
  const hashtagSet = generateHashtags(recommendation);
  const caption = generateCaption(itemName, recommendation, platform);
  const hashtags = formatHashtagsForPlatform(hashtagSet, platform);

  return {
    caption,
    hashtags,
    platform: preset,
    fullText: `${caption}\n\n${hashtags}`,
  };
}

// ===== COMMUNITY POST SHARING =====

export interface CommunityShareContent {
  title: string;
  message: string;
  url: string;
  hashtags: string;
}

function generatePostUrl(postId: string): string {
  // Generate shareable deep link URL
  // In production, this would be your actual domain
  return `https://cleanscan.app/post/${postId}`;
}

function generateCommunityHashtags(post: CommunityPost): string[] {
  const modeConfig = LIFESTYLE_MODES[post.mode];
  const baseHashtags = ['#CleanScan', '#BeforeAndAfter', '#CleaningTransformation'];
  
  // Mode-specific hashtags
  const modeHashtags: Record<string, string[]> = {
    home: ['#HomeCleaning', '#HouseholdTips', '#CleanHome'],
    restaurant: ['#RestaurantCleaning', '#CommercialKitchen', '#FoodSafety'],
    hotel: ['#HospitalityCleaning', '#HotelMaintenance', '#GuestExperience'],
    medical: ['#MedicalCleaning', '#HealthcareSafety', '#ClinicalCare'],
    vehicle: ['#AutoDetailing', '#CarCleaning', '#VehicleCare'],
    office: ['#OfficeCleaning', '#WorkplaceHygiene', '#ProfessionalSpace'],
    gym: ['#GymCleaning', '#FitnessFacility', '#EquipmentCare'],
    salon: ['#SalonCleaning', '#BeautyStandards', '#SalonHygiene'],
    workshop: ['#WorkshopCleaning', '#ToolMaintenance', '#SafeWorkspace'],
    retail: ['#RetailCleaning', '#StoreHygiene', '#CustomerExperience'],
  };

  const modeTags = modeHashtags[post.mode] || [];
  
  // Add item-specific hashtags
  const itemHashtags: string[] = [];
  if (post.itemType) {
    const itemTag = post.itemType.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, '');
    if (itemTag.length > 0) {
      itemHashtags.push(`#${itemTag}`);
    }
  }

  // Trending/engagement hashtags
  const trendingHashtags = [
    '#CleaningHacks',
    '#SatisfyingClean',
    '#CleaningMotivation',
    '#TransformationTuesday',
  ];

  return [
    ...baseHashtags,
    ...modeTags.slice(0, 3),
    ...itemHashtags,
    ...trendingHashtags.slice(0, 2),
  ];
}

export function generateCommunityPostShareContent(
  post: CommunityPost,
  platform: SocialPlatform
): CommunityShareContent {
  const modeConfig = LIFESTYLE_MODES[post.mode];
  const postUrl = generatePostUrl(post.id);
  const allHashtags = generateCommunityHashtags(post);
  
  // Platform-specific character limits
  const platformLimits: Record<SocialPlatform, number> = {
    twitter: 280,
    instagram: 2200,
    facebook: 5000,
    tiktok: 2200,
  };

  const limit = platformLimits[platform];

  // Generate platform-optimized content
  let title = '';
  let message = '';
  let hashtags = '';

  switch (platform) {
    case 'twitter':
      title = `${post.title} 🧼✨`;
      const twitterStats = [];
      if (post.costSaved) twitterStats.push(`💰 Saved $${post.costSaved}`);
      if (post.timeTaken) twitterStats.push(`⏱️ ${post.timeTaken}min`);
      
      message = [
        title,
        twitterStats.length > 0 ? twitterStats.join(' • ') : '',
        `🏢 ${modeConfig.name}`,
        '',
        `See the transformation 👉 ${postUrl}`,
      ].filter(Boolean).join('\n');
      
      hashtags = allHashtags.slice(0, 3).join(' ');
      break;

    case 'instagram':
      title = `✨ ${post.title}`;
      const instaStats = [];
      if (post.costSaved) instaStats.push(`💰 Cost Saved: $${post.costSaved}`);
      if (post.timeTaken) instaStats.push(`⏱️ Time Taken: ${post.timeTaken} minutes`);
      if (post.cleaningMethod) instaStats.push(`🧽 Method: ${post.cleaningMethod}`);
      
      message = [
        title,
        '',
        post.description || `Amazing ${post.itemType} cleaning transformation!`,
        '',
        instaStats.join('\n'),
        '',
        `📱 Shared from CleanScan - Your AI Cleaning Expert`,
        `🔗 View full post: ${postUrl}`,
        '',
        `#${modeConfig.name}Cleaning`,
      ].filter(Boolean).join('\n');
      
      hashtags = allHashtags.join(' ');
      break;

    case 'facebook':
      title = `${post.title} - ${modeConfig.name} Transformation`;
      const fbStats = [];
      if (post.costSaved) fbStats.push(`💰 Money Saved: $${post.costSaved}`);
      if (post.timeTaken) fbStats.push(`⏱️ Time Invested: ${post.timeTaken} minutes`);
      if (post.cleaningMethod) fbStats.push(`🧼 Cleaning Method: ${post.cleaningMethod}`);
      
      message = [
        `🎉 ${title}`,
        '',
        post.description || `Check out this incredible ${post.itemType} cleaning transformation from the ${modeConfig.name} industry!`,
        '',
        fbStats.length > 0 ? '📊 Results:' : '',
        ...fbStats,
        '',
        `This transformation was shared on CleanScan, the AI-powered cleaning guidance platform trusted by professionals and homeowners alike.`,
        '',
        `👉 See the full before & after photos and learn the exact cleaning process:`,
        postUrl,
        '',
        `🌟 Join thousands of others who are transforming their cleaning routines with expert AI guidance!`,
      ].filter(Boolean).join('\n');
      
      hashtags = allHashtags.slice(0, 10).join(' ');
      break;

    case 'tiktok':
      title = `${post.title} 😍`;
      const tiktokStats = [];
      if (post.costSaved) tiktokStats.push(`Saved $${post.costSaved}`);
      if (post.timeTaken) tiktokStats.push(`Done in ${post.timeTaken}min`);
      
      message = [
        title,
        '',
        tiktokStats.join(' • '),
        '',
        post.description?.slice(0, 100) || `${post.itemType} transformation!`,
        '',
        `🏢 Industry: ${modeConfig.name}`,
        post.cleaningMethod ? `🧽 Method: ${post.cleaningMethod}` : '',
        '',
        `Full guide: ${postUrl}`,
        '',
        '#CleanScan #BeforeAndAfter #SatisfyingClean',
      ].filter(Boolean).join('\n');
      
      hashtags = allHashtags.slice(0, 8).join(' ');
      break;
  }

  // Ensure we don't exceed platform limits
  const fullContent = `${message}\n\n${hashtags}`;
  if (fullContent.length > limit) {
    // Trim hashtags if needed
    const availableHashtagSpace = limit - message.length - 2;
    if (availableHashtagSpace > 0) {
      const trimmedHashtags = hashtags.slice(0, availableHashtagSpace);
      hashtags = trimmedHashtags.substring(0, trimmedHashtags.lastIndexOf('#'));
    } else {
      hashtags = '';
    }
  }

  return {
    title,
    message,
    url: postUrl,
    hashtags,
  };
}
