import { AlgorithmLab } from "@/features/algorithm-lab/components/AlgorithmLab";
import archive from "../../data/euromillions.json";

export default function Home() {
  const history = archive.map(({ date, numbers, stars }) => ({
    date,
    numbers,
    stars,
  }));
  return <AlgorithmLab history={history} />;
}
