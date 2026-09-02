import { useSession } from "@contexts";

export function Home() {
  const user = useSession();

  if (user === undefined) return null;
  return <p>{user ? `Welcome, ${user.name}` : "Not logged in"}</p>;
}
