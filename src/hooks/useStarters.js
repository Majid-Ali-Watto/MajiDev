import { getTotalExperince } from "../utils/getExpYears";
import useContent from "./useContent";

// The chat's suggested questions with the answers the admin wrote (/admin → Starter questions), so they need no request
// to the backend
export default function useStarters() {
  const { experience } = useContent("stats");
  return useContent("starters").map(({ question, answer }) => ({ question, answer: answer.replaceAll("Y-M-D", getTotalExperince(experience)) }));
}
