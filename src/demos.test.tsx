import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { DemoFrame } from './components/Demo';
import { demos } from './data/demos';
import NovaReplay from './pages/Nova/NovaReplay';
import CocoaWalkthrough from './pages/TikRune/CocoaWalkthrough';
import MigrationExplorer from './pages/CloudShift/MigrationExplorer';
import StructureViewer from './pages/ProteinViewer/StructureViewer';
import Projects from './pages/Projects/Projects';

// Three.js ships untranspiled modules and jsdom has no WebGL, so the scene always fails here.
jest.mock('./pages/ProteinViewer/scene', () => ({
  createScene: () => {
    throw new Error('No WebGL');
  },
  foldColours: {},
  elementColours: {},
}));

beforeAll(() => {
  window.scrollTo = jest.fn();
  Element.prototype.scrollIntoView = jest.fn();
});

test.each(Object.values(demos))(
  '$to opens a page with its demo and status',
  async (demo) => {
    window.history.pushState({}, '', demo.to);
    render(<App />);
    const anchor = demo.to.split('#')[1];
    await screen.findAllByText('My role', {}, { timeout: 15000 });
    expect(document.getElementById(anchor)).toBeInTheDocument();
    expect(document.title).not.toMatch(/not found/i);
  },
  20000,
);

test('the project list offers every demo', () => {
  render(
    <MemoryRouter>
      <Projects />
    </MemoryRouter>,
  );
  const links = screen.getAllByRole('link', { name: /^Try demo/ });
  expect(links.map((link) => link.getAttribute('href')).sort()).toEqual(
    Object.values(demos)
      .map(({ to }) => to)
      .sort(),
  );
});

test('a demo that crashes leaves a message in its place', () => {
  const quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  const Broken = () => {
    throw new Error('broken');
  };
  render(
    <DemoFrame status="interactive" note="Note" label="Broken demo">
      <Broken />
    </DemoFrame>,
  );
  expect(screen.getByRole('alert')).toHaveTextContent(/couldn’t load/);
  quiet.mockRestore();
});

test('the Nova replay plays, pauses, steps and stops at the end', () => {
  jest.useFakeTimers();
  render(<NovaReplay />);
  expect(screen.getByText(/Step 1 of 6/)).toBeInTheDocument();
  act(() => void jest.advanceTimersByTime(60000));
  expect(screen.getByText(/Step 1 of 6/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Play' }));
  act(() => void jest.advanceTimersByTime(8000));
  expect(screen.getByText(/Step 2 of 6/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
  act(() => void jest.advanceTimersByTime(60000));
  expect(screen.getByText(/Step 2 of 6/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /5. Qualification/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Play' }));
  act(() => void jest.advanceTimersByTime(13000));
  expect(screen.getByText(/Step 6 of 6/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Restart' }));
  expect(screen.getByText(/Step 1 of 6/)).toBeInTheDocument();
  jest.useRealTimers();
});

test('clearing cocoa evidence changes the thesis, and reset restores it', () => {
  render(<CocoaWalkthrough />);
  fireEvent.click(screen.getByRole('button', { name: /Evidence/ }));
  fireEvent.click(screen.getByRole('checkbox', { name: /Company filing/ }));
  fireEvent.click(screen.getByRole('checkbox', { name: /Seasonal forecast/ }));
  fireEvent.click(screen.getByRole('button', { name: /Thesis/ }));
  expect(screen.getByText(/^Supported so far/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'The next harvest recovers' }));
  expect(screen.getByText(/^Challenged\./)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
  fireEvent.click(screen.getByRole('button', { name: /Thesis/ }));
  expect(screen.getByText(/^Contested\./)).toBeInTheDocument();
});

test('the migration explorer separates planned, manual and blocked work', () => {
  render(<MigrationExplorer />);
  const sample = screen.getByRole('combobox', { name: 'Sample application' });
  fireEvent.change(sample, { target: { value: 'order-events' } });
  const mapping = within(screen.getByRole('region', { name: 'Mapping' }));
  expect(mapping.getByRole('button', { name: /OrderStatusFunction.*Planned/ })).toBeVisible();
  expect(mapping.getByRole('button', { name: /SettlementFunction.*Blocked/ })).toBeVisible();
  expect(mapping.getByRole('button', { name: /OrderStreamFunction.*Manual/ })).toBeVisible();

  fireEvent.click(screen.getByRole('button', { name: 'Cost and effort' }));
  expect(screen.getByText(/no agreed target yet/)).toBeInTheDocument();
  expect(screen.queryByText(/^\$/)).not.toBeInTheDocument();
  fireEvent.change(sample, { target: { value: 'simple-api' } });
  expect(screen.getByText('$28.39')).toBeInTheDocument();
});

test.each([
  ['file', { ok: false, status: 404 }, /file could not be loaded/],
  ['page instead of the file', { ok: true, text: async () => '<html></html>' }, /file could not/],
])('the viewer shows a still picture for a missing %s', async (_, response, message) => {
  global.fetch = jest.fn().mockResolvedValue(response) as jest.Mock;
  render(<StructureViewer />);
  expect(await screen.findByRole('alert')).toHaveTextContent(message as RegExp);
  expect(screen.getByRole('img', { name: /Ubiquitin/ })).toBeInTheDocument();
});
