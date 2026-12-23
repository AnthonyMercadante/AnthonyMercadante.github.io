import ProjectIconImage from '../assets/images/VRProjectsIcon.png';
import ProjectIconImage2 from '../assets/images/BotProjects.png';
import ProjectIconImage3 from '../assets/images/ReactProjectIcon.png';
import ProjectIconImage4 from '../assets/images/Machine Learning.webp';
import ProjectIconImage6 from '../assets/images/video-games-projects.png';
import { openMemory } from './openMemory';
import { tikRune } from './tikRune';
import { nova } from './nova';
import { cloudShift } from './cloudShift';
import { protein } from './protein';

export const featuredProjects = [
  {
    name: nova.name,
    lang: 'Laravel / Vue',
    tags: nova.tags,
    url: nova.route,
    studio: false,
  },
  {
    name: tikRune.name,
    lang: 'Laravel / React Native',
    tags: tikRune.tags,
    url: tikRune.url,
    studio: true,
    chapter: 'raethexn',
    privateRepo: true,
  },
  {
    name: openMemory.name,
    lang: 'Laravel / Vue',
    tags: openMemory.tags,
    url: openMemory.repository,
    studio: true,
    chapter: 'raethexn',
  },
  {
    name: cloudShift.name,
    lang: 'Python',
    tags: cloudShift.tags,
    url: cloudShift.route,
    studio: true,
    chapter: 'raethexn',
    privateRepo: true,
  },
  {
    name: protein.name,
    lang: 'TypeScript',
    tags: protein.tags,
    url: protein.route,
    studio: false,
  },
  {
    name: 'AircraftIdentificationAI',
    lang: 'Python',
    tags: ['YOLOv8', 'Data pipeline', 'Museum archive'],
    url: 'https://github.com/AnthonyMercadante/AircraftIdentificationAI',
    studio: false,
    chapter: 'research',
  },
  {
    name: 'FlowChannel-XR',
    lang: 'C#',
    tags: ['Unity', 'XR', 'Simulation'],
    url: 'https://github.com/AnthonyMercadante/FlowChannel-XR',
    studio: false,
    chapter: 'xr-lab',
  },
  {
    name: 'nl2sql-poc',
    lang: 'Python',
    tags: ['NLP', 'LLM', 'SQL'],
    url: 'https://github.com/AnthonyMercadante/nl2sql-poc',
    studio: false,
  },
  {
    name: 'StockPeek',
    lang: 'Python',
    tags: ['CLI', 'Finance'],
    url: 'https://github.com/AnthonyMercadante/StockPeek',
    studio: false,
    // The markets became an interest in the same lockdown that sent me back to software.
    chapter: 'back-to-software',
  },
];

export const archiveCategories = [
  {
    title: 'Game Projects',
    route: '/Games/Void',
    imageUrl: ProjectIconImage6,
    chapter: 'the-lean-year',
  },
  { title: 'VR Projects', route: '/XRDeveloper', imageUrl: ProjectIconImage, chapter: 'xr-lab' },
  { title: 'Bot Projects', route: '/Bots', imageUrl: ProjectIconImage2, chapter: 'the-bot' },
  {
    title: 'React Native Projects',
    route: '/ReactProjects',
    imageUrl: ProjectIconImage3,
    chapter: 'the-hand-coded-years',
  },
  {
    title: 'Machine Learning Projects',
    route: '/MachineLearningProjects',
    imageUrl: ProjectIconImage4,
    chapter: 'research',
  },
];
