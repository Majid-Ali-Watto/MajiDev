import { Box, Button, Card, CardBody, Flex, Heading, SimpleGrid, Tag, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import PropTypes from "prop-types";
import CardImage from "./CardImage";
import CommandLine from "./CommandLine";
import { fadeInUp } from "../data/fadeInUpTransitionConfig";

// Large cards for a page with few items (Services, Blogs, Packages): two a row, each with its whole description, unlike ui/CardsList.
// When the count is odd, the first one takes a full row, so none is left alone at the end.
export default function FeatureCards({ items, headingAs = "h2" }) {
  return (
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={[3, 4, 6]}>
      {items.map(({ title, description, imgURL, meta, tags, command, actions }, index) => {
        const isWide = items.length % 2 === 1 && index === 0;
        const row = isWide ? "md" : "2xl"; // from here the image is beside the text instead of on top
        return (
          <Box key={index} gridColumn={isWide ? { md: "span 2" } : undefined}>
            <motion.div initial="hidden" whileInView="visible" variants={fadeInUp} viewport={{ once: true }} style={{ height: "100%" }}>
              <Card
                height="100%"
                direction={{ base: "column", [row]: "row" }}
                variant="filled"
                bg="card"
                borderRadius="2xl"
                overflow="hidden"
                role="group"
                transition="box-shadow 0.3s ease"
                _hover={{ boxShadow: "lg" }}
              >
                {imgURL && (
                  <Box flexShrink={0} alignSelf="center" width={{ base: "100%", [row]: "50%" }} ml={{ [row]: 6 }} my={{ [row]: 6 }} borderRadius={{ [row]: "xl" }} overflow="hidden">
                    <CardImage src={imgURL} alt={title} />
                  </Box>
                )}
                <CardBody as={Flex} flexDirection="column" minW={0} p={[4, 6]}>
                  {meta && (
                    <Text mb={2} fontSize="sm" opacity={0.7}>
                      {meta}
                    </Text>
                  )}
                  <Heading as={headingAs} size="md" textAlign="left">
                    {title}
                  </Heading>
                  <Text mt={3} opacity={0.85}>
                    {description}
                  </Text>
                  <Flex wrap="wrap" gap={1.5} mt={4} mb={5}>
                    {tags?.map((label) => (
                      <Tag key={label} size="sm" borderRadius="full">
                        {label}
                      </Tag>
                    ))}
                  </Flex>
                  {command && (
                    <Box mb={5}>
                      <CommandLine>{command}</CommandLine>
                    </Box>
                  )}
                  <Flex wrap="wrap" gap={3} mt="auto">
                    {actions
                      .filter(({ href }) => href)
                      .map(({ label, href, ariaLabel }, i) => (
                        <Button key={label} as="a" href={href} target="_blank" rel="noopener noreferrer" size="sm" colorScheme="teal" variant={i === 0 ? "solid" : "soft"} aria-label={ariaLabel}>
                          {label}
                        </Button>
                      ))}
                  </Flex>
                </CardBody>
              </Card>
            </motion.div>
          </Box>
        );
      })}
    </SimpleGrid>
  );
}

FeatureCards.propTypes = {
  headingAs: PropTypes.string, // one level under the heading above the cards
  items: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string,
      description: PropTypes.string,
      imgURL: PropTypes.string,
      meta: PropTypes.string, // a small line above the title
      tags: PropTypes.arrayOf(PropTypes.string),
      command: PropTypes.string, // shown with a copy button
      // The buttons, most important first; one without a link is left out. `ariaLabel` = what it says to a screen reader
      actions: PropTypes.arrayOf(PropTypes.shape({ label: PropTypes.string, href: PropTypes.string, ariaLabel: PropTypes.string })).isRequired,
    }),
  ).isRequired,
};
