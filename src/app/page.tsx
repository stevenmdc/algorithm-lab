import { LabTabs } from "@/features/algorithm-lab/components/LabTabs";
import archive from "../../data/euromillions.json";

export default function Home() {
  const history = archive.map(({ date, numbers, stars }) => ({
    date,
    numbers,
    stars,
  }));
  return <LabTabs history={history} />;
}
