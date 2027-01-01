import { Box, Button } from "@chakra-ui/react";
import { FaArrowRight, FaComments } from "react-icons/fa6";
import { Link as RouterLink } from "react-router-dom";
import useContent from "../hooks/useContent";
import CtaBanner from "../ui/CtaBanner";
import FeatureCards from "../ui/FeatureCards";
import SectionHeader from "../ui/SectionHeader";
import { mentionedSkills } from "../utils/jobMatch";

export default function Services() {
  const services = useContent("services");
  const skills = useContent("skills");
  return (
    <Box as="section" id="services">
      <SectionHeader heading="Services" />
      <FeatureCards
        items={services.map((service) => ({
          ...service,
          tags: mentionedSkills(service.description, skills),
          actions: [{ label: "Hire Me", href: service.link, ariaLabel: `Hire me for ${service.title}` }],
        }))}
      />
      <CtaBanner icon={FaComments} title="Have a project in mind?" text="Tell me what you need, and we can work out where to start.">
        <Button as={RouterLink} to="/contact" variant="soft" flexShrink={0} rightIcon={<FaArrowRight />}>
          Contact Me
        </Button>
      </CtaBanner>
    </Box>
  );
}
