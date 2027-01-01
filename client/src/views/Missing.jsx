import { Link } from '../components/Link.jsx';

export default function Missing({ what = 'page' }) {
  return (
    <div className="empty">
      <h1>That {what} isn’t here</h1>
      <p>It may have been removed, or the link is out of date.</p>
      <Link className="btn solid" to="#/">Go home</Link>
    </div>
  );
}
