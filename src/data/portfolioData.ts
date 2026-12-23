export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  tech: string[];
  github?: string;
  live?: string;
  year: string;
  accent: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  spineColor: string;
  spineTextColor: string;
  rating: number;
  finishedYear: string;
  genre: string;
  takeaway: string;
  quote: string;
}

export interface PhotoItem {
  id: string;
  title: string;
  location: string;
  date: string;
  caption: string;
  gradient: string;
  camera: string;
}

export interface InstaPost {
  id: string;
  caption: string;
  likes: number;
  date: string;
  gradient: string;
  tag: string;
}

export const PORTFOLIO_DATA = {
  owner: {
    name: 'SP',
    fullName: 'Your Name (SP)',
    handle: '@sp.portfolio',
    role: '[Your Role / Title]',
    location: '[Your City]',
    email: 'hello@example.com',
    bio: '[Add a short 1-2 sentence intro about what you build and care about.]',
    status: '[Your Availability Status]',
    avatarInitials: 'SP',
  },

  instagram: {
    username: 'your.instagram',
    displayName: 'SP',
    bio: '[Line 1: Your bio]\n[Line 2: Photography / Hobbies]',
    followers: '000',
    following: '000',
    postsCount: '00',
    profileUrl: 'https://instagram.com',
    posts: [
      { id: 'ig-1', caption: '[Post 1 caption]', likes: 0, date: 'Date', gradient: 'from-amber-800 via-orange-900 to-stone-900', tag: 'Photo 1' },
      { id: 'ig-2', caption: '[Post 2 caption]', likes: 0, date: 'Date', gradient: 'from-sky-700 via-indigo-800 to-slate-900', tag: 'Photo 2' },
      { id: 'ig-3', caption: '[Post 3 caption]', likes: 0, date: 'Date', gradient: 'from-emerald-700 via-teal-800 to-slate-900', tag: 'Photo 3' },
      { id: 'ig-4', caption: '[Post 4 caption]', likes: 0, date: 'Date', gradient: 'from-rose-700 via-red-900 to-stone-900', tag: 'Photo 4' },
      { id: 'ig-5', caption: '[Post 5 caption]', likes: 0, date: 'Date', gradient: 'from-lime-700 via-emerald-800 to-stone-900', tag: 'Photo 5' },
      { id: 'ig-6', caption: '[Post 6 caption]', likes: 0, date: 'Date', gradient: 'from-amber-600 via-yellow-800 to-stone-900', tag: 'Photo 6' },
    ] as InstaPost[],
  },

  linkedin: {
    name: 'Your Name (SP)',
    headline: '[Your LinkedIn Headline | Skills & Focus]',
    location: '[Your City]',
    connections: '500+',
    profileUrl: 'https://linkedin.com',
    about: '[Add your LinkedIn summary / background here.]',
    experience: [
      {
        role: '[Current Role]',
        company: '[Company Name]',
        period: '[Year – Present]',
        summary: '[Brief summary of your impact and responsibilities.]',
      },
      {
        role: '[Previous Role]',
        company: '[Company Name]',
        period: '[Year – Year]',
        summary: '[Brief summary of what you built.]',
      },
    ],
    education: {
      school: '[Your Degree & University]',
      period: '[Year – Year]',
    },
  },

  github: {
    username: 'your-github',
    profileUrl: 'https://github.com',
  },

  projects: [
    {
      id: 'proj-1',
      title: 'Project 01',
      tagline: '[Short one-line project summary]',
      description: '[Replace with your first project description, problem solved, and key outcomes.]',
      tech: ['Tech 1', 'Tech 2', 'Tech 3'],
      github: 'https://github.com',
      live: '#',
      year: '2026',
      accent: 'from-amber-500 to-orange-600',
    },
    {
      id: 'proj-2',
      title: 'Project 02',
      tagline: '[Short one-line project summary]',
      description: '[Replace with your second project description and architecture highlights.]',
      tech: ['Tech 1', 'Tech 2', 'Tech 3'],
      github: 'https://github.com',
      live: '#',
      year: '2025',
      accent: 'from-sky-500 to-indigo-600',
    },
    {
      id: 'proj-3',
      title: 'Project 03',
      tagline: '[Short one-line project summary]',
      description: '[Replace with your third project description and live link.]',
      tech: ['Tech 1', 'Tech 2', 'Tech 3'],
      github: 'https://github.com',
      year: '2024',
      accent: 'from-emerald-500 to-teal-600',
    },
  ] as Project[],

  skills: [
    { category: 'Frontend', items: ['[Skill 1]', '[Skill 2]', '[Skill 3]', '[Skill 4]'] },
    { category: 'Backend', items: ['[Skill 1]', '[Skill 2]', '[Skill 3]'] },
    { category: 'Tools & Cloud', items: ['[Tool 1]', '[Tool 2]', '[Tool 3]'] },
  ],

  books: [
    {
      id: 'book-1',
      title: 'Book 01 (Blue Spine)',
      author: '[Author Name]',
      spineColor: '#4a7094',
      spineTextColor: '#e9f1f7',
      rating: 5,
      finishedYear: '[Year]',
      genre: '[Genre]',
      takeaway: '[Add your key takeaway from this book here.]',
      quote: '[Add a favorite quote from this book.]',
    },
    {
      id: 'book-2',
      title: 'Book 02 (Terracotta Spine)',
      author: '[Author Name]',
      spineColor: '#b96b3d',
      spineTextColor: '#fdf2e9',
      rating: 5,
      finishedYear: '[Year]',
      genre: '[Genre]',
      takeaway: '[Add your key takeaway from this book here.]',
      quote: '[Add a favorite quote from this book.]',
    },
    {
      id: 'book-3',
      title: 'Book 03 (Sage Spine)',
      author: '[Author Name]',
      spineColor: '#7a8f63',
      spineTextColor: '#f3f7ee',
      rating: 4,
      finishedYear: '[Year]',
      genre: '[Genre]',
      takeaway: '[Add your key takeaway from this book here.]',
      quote: '[Add a favorite quote from this book.]',
    },
    {
      id: 'book-4',
      title: 'Book 04 (Cream Spine)',
      author: '[Author Name]',
      spineColor: '#d9cfb2',
      spineTextColor: '#473c29',
      rating: 4,
      finishedYear: '[Year]',
      genre: '[Genre]',
      takeaway: '[Add your key takeaway from this book here.]',
      quote: '[Add a favorite quote from this book.]',
    },
  ] as Book[],

  photos: [
    {
      id: 'ph-1',
      title: 'Photo 01',
      location: '[Location]',
      date: '[Date]',
      caption: '[Add your photo caption here]',
      gradient: 'from-amber-900 via-stone-800 to-slate-950',
      camera: '[Lens / Camera]',
    },
    {
      id: 'ph-2',
      title: 'Photo 02',
      location: '[Location]',
      date: '[Date]',
      caption: '[Add your photo caption here]',
      gradient: 'from-emerald-800 via-teal-900 to-slate-900',
      camera: '[Lens / Camera]',
    },
    {
      id: 'ph-3',
      title: 'Photo 03',
      location: '[Location]',
      date: '[Date]',
      caption: '[Add your photo caption here]',
      gradient: 'from-orange-800 via-amber-900 to-stone-900',
      camera: '[Lens / Camera]',
    },
  ] as PhotoItem[],
};
