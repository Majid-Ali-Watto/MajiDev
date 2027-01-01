import { Suspense, useRef } from "react";
import { Box, Button } from "@chakra-ui/react";
import { useInView } from "framer-motion";
import { Link as RouterLink } from "react-router-dom";
import { FaArrowRight, FaFolderOpen } from "react-icons/fa";
import useContent from "../hooks/useContent";
import CardsList from "../ui/CardsList";
import CtaBanner from "../ui/CtaBanner";
import SectionHeader from "../ui/SectionHeader";

const SHOWN = 3;
const HEADING = "Featured Projects";

// The real heading, not a grey bar: it can show at the lower edge of the first screen for as long as nobody scrolls
const Placeholder = (
  <Box minH="30rem">
    <SectionHeader as="h2" heading={HEADING} />
  </Box>
);

function Newest() {
  const projects = useContent("projects");
  return (
    <>
      <CardsList id="featured-projects" heading={HEADING} headingAs="h2" list={projects.slice(0, SHOWN)} buttons={["Live Preview", "Visit GitHub"]} preview />
      <CtaBanner icon={FaFolderOpen} title={`${projects.length} projects in all`} text="AI developer tools, web apps, desktop apps and browser extensions.">
        <Button as={RouterLink} to="/projects" colorScheme="teal" flexShrink={0} rightIcon={<FaArrowRight />}>
          See all projects
        </Button>
      </CtaBanner>
    </>
  );
}

// The newest projects under the home page's intro. The section is large, so it is fetched only once the visitor scrolls to it.
export default function FeaturedProjects() {
  const ref = useRef(null);
  const isSeen = useInView(ref, { once: true, margin: "0px 0px -120px 0px" });
  return (
    <Box ref={ref} mt={[8, 12]}>
      {isSeen ? (
        <Suspense fallback={Placeholder}>
          <Newest />
        </Suspense>
      ) : (
        Placeholder
      )}
    </Box>
  );
}
