import { getAllPlaces } from "@/lib/temples";
import { HomeExperience } from "@/components/HomeExperience";

export const revalidate = 300;

export default async function HomePage() {
  const places = await getAllPlaces();
  return <HomeExperience places={places} />;
}
