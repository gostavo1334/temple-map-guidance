import { getTemples } from "@/lib/temples";
import { MapExplorer } from "@/components/MapExplorer";

export const revalidate = 60;

export default async function HomePage() {
  const temples = await getTemples();
  return <MapExplorer temples={temples} />;
}
