import { type DetailRoute } from "@/components/Details";
import { ParmejanoDetails } from "@/components/ParmejanoDetails";

export default function Overlay(props: DetailRoute) {
  return <ParmejanoDetails {...props} modal />;
}
