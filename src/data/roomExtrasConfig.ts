export interface TrophyAchievement {
  id: string;
  image: string;
  title: string;
  position: string;
  event: string;
  year: string;
}

export const ROBOT_CONFIG = {
  greeting: "Hi, I'm Swastik's bot. Click the monitor to see his work!",
} as const;

export const TROPHY_ACHIEVEMENTS: TrophyAchievement[] = [
  {
    id: 'innovex',
    image: '/assets/room/trophy-1.png',
    title: 'Innovex',
    position: 'Runner-up',
    event: 'Innovex Innovation Challenge',
    year: '2025',
  },
  {
    id: 'shark-tank',
    image: '/assets/room/trophy-2.png',
    title: 'Shark Tank, JUET',
    position: '1st Place',
    event: 'JUET Entrepreneurship Pitch',
    year: '2025',
  },
  {
    id: 'speakathon',
    image: '/assets/room/trophy-3.png',
    title: 'Speakathon, OIST Bhopal',
    position: '1st Place',
    event: 'OIST Annual Oratory Event',
    year: '2025',
  },
  {
    id: 'grab-gab',
    image: '/assets/room/trophy-4.png',
    title: 'Grab & Gab Speaking Competition',
    position: '1st Place',
    event: 'Inter-College Speaking Contest',
    year: '2024',
  },
  {
    id: 'extempore',
    image: '/assets/room/trophy-3.png',
    title: 'Extempore, National Science Day',
    position: '2nd Place',
    event: 'National Science Day',
    year: '2025',
  },
];
