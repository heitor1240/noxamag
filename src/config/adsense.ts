// Google AdSense Configuration
// Replace these values with your actual AdSense ad slot IDs

export const AD_SLOTS = {
  // Top banner on homepage
  HOME_TOP_BANNER: '1234567890',
  
  // In-feed ads between company cards
  HOME_IN_FEED: '9876543210',
  
  // Bottom banner on homepage
  HOME_BOTTOM_BANNER: '5678901234',
  
  // Company detail page ads
  COMPANY_SIDEBAR: '1111111111',
  COMPANY_BOTTOM: '2222222222',
  
  // Footer/site-wide ads
  FOOTER_BANNER: '3333333333',
} as const;

// To enable Google AdSense:
// 1. Sign up for Google AdSense at https://www.google.com/adsense
// 2. Get your Publisher ID (ca-pub-XXXXXXXXXXXXXXXX)
// 3. Replace the placeholder in index.html with your Publisher ID
// 4. Create ad units in AdSense dashboard and get the ad slot IDs
// 5. Replace the placeholder values above with your actual ad slot IDs
// 6. Add your domain to AdSense for verification
