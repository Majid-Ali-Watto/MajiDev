import { Box, Button } from "@chakra-ui/react";
import { FaExternalLinkAlt } from "react-icons/fa";
import { FaMedium } from "react-icons/fa6";
import useContent from "../hooks/useContent";
import CtaBanner from "../ui/CtaBanner";
import FeatureCards from "../ui/FeatureCards";
import SectionHeader from "../ui/SectionHeader";
import { devArticles } from "../data/generic-data";
import { monthYear } from "../utils/parseDate";

export default function Blogs() {
  const blogs = useContent("blogs");
  return (
    <Box as="section" id="blogs">
      <SectionHeader heading="Blogs" />
      <FeatureCards
        items={blogs.map(({ date, readTime, stack, ...blog }) => ({
          ...blog,
          meta: [date && monthYear(date), readTime].filter(Boolean).join(" · "),
          tags: stack,
          actions: [{ label: "Read Article", href: blog.link, ariaLabel: `Read ${blog.title}` }],
        }))}
      />
      <CtaBanner icon={FaMedium} title="Read more on Medium" text="Follow me there to see new articles first.">
        <Button as="a" href={devArticles} target="_blank" rel="noopener noreferrer" variant="soft" flexShrink={0} rightIcon={<FaExternalLinkAlt size="0.7em" />}>
          Visit Medium
        </Button>
      </CtaBanner>
    </Box>
  );
}
