import SessionSwitch from "@/components/v2/SessionSwitch";
import HomeOut from "@/components/v2/pages/HomeOut";
import HomeIn from "@/components/v2/pages/HomeIn";

export default function Home() {
  return <SessionSwitch out={<HomeOut />} in={<HomeIn />} />;
}
