import { Box } from "@chakra-ui/react";
import useContent from "../hooks/useContent";
import useScrollToHash from "../hooks/useScrollToHash";
import FeatureCards from "../ui/FeatureCards";
import SectionHeader from "../ui/SectionHeader";

// "https://www.npmjs.com/package/circle-loader" → "npm install circle-loader"
function installCommand(link) {
  const name = link?.match(/npmjs\.com\/package\/((?:@[\w.-]+\/)?[\w.-]+)/)?.[1];
  return name && `npm install ${name}`;
}

// Under the cards on the Projects page
export default function Packages() {
  const ref = useScrollToHash("packages");
  const packages = useContent("packages");
  return (
    <Box as="section" id="packages" ref={ref} mt={[8, 12]} scrollMarginTop="6rem">
      <SectionHeader as="h2" heading="npm Packages" />
      <FeatureCards
        headingAs="h3"
        items={packages.map(({ title, description, imgURL, link, gLink, demoLink, install, stack }) => ({
          title,
          description,
          imgURL,
          tags: stack,
          command: install || installCommand(link),
          actions: [
            { label: "View on npm", href: link, ariaLabel: `${title} on npm` },
            { label: "Live Demo", href: demoLink, ariaLabel: `${title} live demo` },
            { label: "GitHub", href: gLink, ariaLabel: `${title} on GitHub` },
          ],
        }))}
      />
    </Box>
  );
}
