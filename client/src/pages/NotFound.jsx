import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Navbar from '../components/common/Navbar.jsx';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 text-center">
        <Card className="max-w-md px-6 py-10">
          <Compass className="mx-auto h-9 w-9 text-ink-muted" strokeWidth={1.5} />
          <h1 className="mt-3 font-display text-3xl text-ink">Page not found</h1>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            That route does not exist. Go back to the PIN entry screen or your host studio.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link to="/">
              <Button>Enter game PIN</Button>
            </Link>
            <Link to="/host/quizzes">
              <Button variant="secondary">Host studio</Button>
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
