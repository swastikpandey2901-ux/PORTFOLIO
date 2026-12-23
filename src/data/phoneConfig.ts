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

export interface PhoneAlbumFolder {
  id: string;
  name: string;
  photos: Array<{ src: string; title: string }>;
}

const albumFile = (folder: string, file: string) => ({
  src: encodeURI(`/album/${folder}/${file}`),
  title: file.replace(/\.[^.]+$/, ''),
});

export const PHONE_ALBUMS: PhoneAlbumFolder[] = [
  {
    id: 'certificate',
    name: 'Certificates',
    photos: [
      'winner shark tank.jpeg',
      'winner speakathon.jpeg',
      'runner up innovex.jpeg',
      'runner up extempore.jpeg',
      'runner up ppt science day.jpeg',
      'certificate of merit.jpeg',
      'certificate of apreciation.jpeg',
      'hachathon participation.jpeg',
      'mock parliament.jpeg',
      'innaugral ceremony.jpeg',
      'particiaption innaugral.jpeg',
    ].map((f) => albumFile('certificate', f)),
  },
  {
    id: 'innovex',
    name: 'Innovex',
    photos: ['I1.jpeg', 'I2.jpeg', 'I3.jpeg', 'I4.jpeg'].map((f) =>
      albumFile('innovex', f)
    ),
  },
  {
    id: 'mr-csbs',
    name: 'Mr CSBS',
    photos: ['M1.jpeg', 'M2.jpeg'].map((f) => albumFile('mr csbs', f)),
  },
  {
    id: 'sac',
    name: 'SAC',
    photos: ['SAC1.jpeg', 'SAC2.jpeg', 'SAC3.jpeg', 'SAC4.jpeg', 'SAC5.jpeg'].map(
      (f) => albumFile('sac', f)
    ),
  },
  {
    id: 'venture-craft',
    name: 'Venture Craft',
    photos: ['VC1.jpeg', 'VC2.jpeg', 'VC3.jpeg', 'VC4.jpeg', 'VC5.jpeg'].map(
      (f) => albumFile('venture craft', f)
    ),
  },
  {
    id: 'venture-verse',
    name: 'Venture Verse',
    photos: [
      'VV1.jpeg',
      'VV2.jpeg',
      'VV3.jpeg',
      'VV4.jpeg',
      'VV5.jpeg',
      'VV6.jpeg',
      'VV7.jpeg',
      'VV8.jpeg',
      'VV9.jpeg',
      'VV10.jpeg',
    ].map((f) => albumFile('venture verse', f)),
  },
  {
    id: 'vigyan-mela',
    name: 'Vigyan Mela',
    photos: ['VM1.jpeg', 'VM2.jpeg', 'VM3.jpeg', 'VM4.jpeg'].map((f) =>
      albumFile('vigyan mela', f)
    ),
  },
];
