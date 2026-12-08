import { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import studio from '../../assets/images/midnight-studio.webp';
import smallStudio from '../../assets/images/midnight-studio-small.webp';
import portrait from '../../assets/images/studio-portrait.webp';
import {
  GitHubIcon, AppleMusicIcon, StravaIcon, VoidIcon, GoodreadsIcon,
  InstagramIcon, TikTokIcon, XIcon, ArrowUpRightIcon,
} from '../../components/SocialIcons';
import './HomePage.css';

const socialLinks = [
  {
    name: 'Strava',
    interest: 'Running',
    href: 'https://strava.app.link/42BwywgdHTb',
    icon: <StravaIcon />,
    color: '#f7a578',
  },
  {
    name: 'Goodreads',
    interest: 'Reading',
    href: 'https://www.goodreads.com/user/show/195355250-anthony-mercadante',
    icon: <GoodreadsIcon />,
    color: '#e3c598',
  },
  {
    name: 'Void',
    interest: 'My game',
    href: 'https://playvoid.net/',
    icon: <VoidIcon />,
    color: '#a8d6a3',
  },
  {
    name: 'Apple Music',
    interest: 'Listening',
    href: 'https://music.apple.com/profile/anthony_mercadante',
    icon: <AppleMusicIcon />,
    color: '#edaba9',
  },
  {
    name: 'GitHub',
    interest: 'Building',
    href: 'https://github.com/AnthonyMercadante',
    icon: <GitHubIcon />,
    color: '#e0e6df',
  },
  {
    name: 'X',
    interest: '@raethexn',
    href: 'https://x.com/raethexn',
    icon: <XIcon />,
    color: '#c3b1e0',
  },
  {
    name: 'TikTok',
    interest: 'In motion',
    href: 'https://www.tiktok.com/@anthony_mercadante',
    icon: <TikTokIcon />,
    color: '#a4d1da',
  },
  {
    name: 'Instagram',
    interest: 'Life lately',
    href: 'https://www.instagram.com/anthony_mercadante/',
    icon: <InstagramIcon />,
    color: '#dea5c3',
  },
];

export default function HomePage() {
  return (
    <div className="studio-home">
      <div className="studio-shell">
        <header className="studio-mast">
          <span><b aria-hidden="true">AM</b> Personal index</span>
          <span>Canada <i aria-hidden="true" /></span>
        </header>
        <div className="studio-layout">
          <div className="studio-profile">
            <figure className="studio-frame">
              <img src={studio} srcSet={smallStudio + ' 760w, ' + studio + ' 1600w'}
                sizes="(min-width: 860px) 56vw, 100vw" width="1600" height="900"
                alt="An illustrated night in the studio, with a glowing monitor between the speakers and a guitar beside the DJ decks." />
              <figcaption>Studio after midnight</figcaption>
            </figure>
            <header className="studio-identity">
              <Link to="/about-me" aria-label="About Anthony Mercadante">
                <img src={portrait} width="60" height="60" alt="" />
              </Link>
              <div>
                <h1><span>Anthony</span>{' '}Mercadante</h1>
                <p>Software &amp; AI Engineer</p>
              </div>
            </header>
            <p className="studio-bio">AI systems and memory infrastructure by day. Running, reading, and developing Void the rest of the time.</p>
          </div>
          <div className="studio-directory">
            <nav aria-label="Find Anthony online">
              <h2>Find me online</h2>
              <div className="studio-grid">
                {socialLinks.map(({ name, href, interest, color, icon }) => (
                  <a key={name} href={href} target="_blank" rel="noopener noreferrer"
                    style={{ '--tile-accent': color } as CSSProperties}
                    aria-label={name + ' — ' + interest + ' (opens in a new tab)'}>
                    <span className="studio-icon">{icon}</span>
                    <span><strong>{name}</strong><small>{interest}</small></span>
                    <ArrowUpRightIcon />
                  </a>
                ))}
              </div>
            </nav>
            <Link className="studio-work" to="/portfolio">
              <span><strong>The work</strong><small>Projects, experience &amp; experiments</small></span>
              <span aria-hidden="true">→</span>
            </Link>
            <div className="studio-affiliations">
              <a href="https://claritydc.com/" target="_blank" rel="noopener noreferrer">Building AI at <strong>Clarity</strong> <ArrowUpRightIcon /></a>
              <a href="https://www.raethexntechnologies.com/" target="_blank" rel="noopener noreferrer">Founder of <strong>Raethexn Technologies</strong> <ArrowUpRightIcon /></a>
            </div>
          </div>
        </div>
        <footer className="studio-footer">
          <nav aria-label="Get to know Anthony">
            <Link to="/about-me">About</Link><Link to="/story">The story</Link><Link to="/Music">My mixes</Link>
          </nav>
          <span>© {new Date().getFullYear()} AM</span>
        </footer>
      </div>
    </div>
  );
}
