import ProjectCollection from '../../components/ProjectCollection';
import MachineLearningProjectIconImage from '../../assets/images/AircraftIdentificationAI.webp';

const projects = [
  {
    title: 'Aircraft Identification AI',
    route: '/AircraftIdentifierAI',
    imageUrl: MachineLearningProjectIconImage,
    description:
      'Student research with the National Air Force Museum of Canada on finding aircraft in photographs, revisited in 2026 with a repeatable archive pipeline.',
    tags: ['Python', 'PyTorch', 'YOLOv8', 'Computer vision'],
  },
];

export default function Collection() {
  return (
    <ProjectCollection
      title="Machine learning"
      description="Computer vision and applied ML"
      chapter="research"
      storyLabel="Where the AI work started properly"
      projects={projects}
    />
  );
}
