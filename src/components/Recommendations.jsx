import { Box, Flex, Icon, Link, Text } from "@chakra-ui/react";
import { FaQuoteLeft } from "react-icons/fa";
import useContent from "../hooks/useContent";
import CardGrid from "../ui/CardGrid";
import SectionHeader from "../ui/SectionHeader";

// What people who worked with Majid say (/admin → About). Nothing shows until there is one.
export default function Recommendations() {
  const { recommendations = [] } = useContent("about");
  if (!recommendations.length) return null;
  return (
    <Box as="section" mt={[8, 12]}>
      <SectionHeader as="h2" heading="Recommendations" />
      <CardGrid>
        {recommendations.map(({ quote, name, role, link }) => (
          <Flex as="figure" key={name} direction="column" gap={4} m={0} h="100%" p={[4, 6]} layerStyle="card" borderRadius="2xl">
            <Icon as={FaQuoteLeft} boxSize={6} color="teal.500" _dark={{ color: "teal.300" }} aria-hidden />
            <Text as="blockquote" flex={1} lineHeight="1.7">
              {quote}
            </Text>
            <Box as="figcaption">
              {link ? (
                <Link href={link} isExternal fontWeight="700">
                  {name}
                </Link>
              ) : (
                <Text fontWeight="700">{name}</Text>
              )}
              {role && (
                <Text fontSize="sm" opacity={0.7}>
                  {role}
                </Text>
              )}
            </Box>
          </Flex>
        ))}
      </CardGrid>
    </Box>
  );
}
