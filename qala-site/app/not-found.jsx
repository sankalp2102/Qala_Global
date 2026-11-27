import Link from "next/link";
import Header from "@/components/Header";
export default function NotFound() {
  return (
    <>
      <Header />
      <main className="page"><div className="container" style={{ textAlign: "center" }}>
        <h1>Page not found</h1>
        <p style={{ marginBottom: 24 }}>The page you are looking for does not exist.</p>
        <Link className="button" href="/">Back to home</Link>
      </div></main>
    </>
  );
}
