/**
 * Easy-to-edit configuration for Swastik's Smartphone OS.
 * Replace [HANDLE], [NUMBER], and [EMAIL] placeholders with your real details anytime.
 */

export const PHONE_CONFIG = {
  ownerName: 'Swastik Pandey',
  avatarPhoto: '/photos/main.jpg',

  // Social handles & contact placeholders (edit these!)
  instagramHandle: 'swastik.pandey.pvt',
  instagramUrl: 'https://www.instagram.com/swastik.pandey.pvt?gwpx=MTZxZXFucHduanRzNA==',
  instagramBio:
    'B.Tech CSBS (2024–2028) • OIST\nEvent Management Head @ SAC OIST\nTech Club Head @ Venture Verse',

  githubUsername: 'swastikpandey2901-ux',
  githubUrl: 'https://github.com/swastikpandey2901-ux',

  linkedinUrl: 'https://www.linkedin.com/in/swastikpandey2901',
  linkedinDisplay: 'linkedin.com/in/swastikpandey2901',
  linkedinHeadline:
    'B.Tech CSBS @ OIST (2024–2028) | Event Management Head (SAC) | Tech Club Head (Venture Verse)',

  whatsappNumber: '919301732087', // +91 9301732087
  emailAddress: 'swastikpandey2901@gmail.com',

  // Photos shown in Instagram grid (from public/photos/)
  photos: [
    { src: '/photos/main.jpg', caption: 'On stage & building projects' },
    { src: '/photos/photo1.jpeg', caption: 'Campus & events' },
    { src: '/photos/photo2.jpeg', caption: 'Tech & Venture Verse' },
    { src: '/photos/photo3.jpeg', caption: 'Moments & memories' },
  ],

  // Ordered preference for call audio (m4a -> mp3 -> aac)
  callAudioSources: [
    { src: '/audio/call.m4a', mime: 'audio/mp4' },
    { src: '/audio/call.mp3', mime: 'audio/mpeg' },
    { src: '/audio/call.aac', mime: 'audio/aac' },
  ],
  callFallbackScript:
    "Hi, I'm Swastik, a jack of many trades. I build web apps, lead student events and love robotics. Please leave me a message on any of my profiles, or connect with me on WhatsApp, LinkedIn or mail.",
} as const;
