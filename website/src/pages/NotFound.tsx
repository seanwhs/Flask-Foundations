import { Link } from "react-router-dom";
import { Button } from "../components/ui/primitives";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <p className="font-display text-6xl font-bold text-teal-dark">404</p>
      <h1 className="mt-3 font-display text-2xl font-bold text-ink">Page not found</h1>
      <p className="mt-2 text-sm text-slatey">
        The path you followed does not exist in this portal. The reader, downloads, sandbox, and 3D map are
        one click away — or go back to the start.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/"><Button>Back to home</Button></Link>
        <Link to="/reader"><Button variant="outline">Open the reader</Button></Link>
      </div>
    </div>
  );
}
