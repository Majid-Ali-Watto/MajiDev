/** @format */

import { Box, Flex, Icon, Link, Text } from "@chakra-ui/react";
import useContactLinks from "../hooks/useContactLinks";
import useContent from "../hooks/useContent";

function Footer() {
  const { devName: owner } = useContent("settings");
  const contacts = useContactLinks();
  return (
    <Box as="footer" mt={[4, 6]}>
      {/* Extra bottom padding on phones and tablets keeps it clear of the fixed chat and theme buttons */}
      <Flex direction={{ base: "column", lg: "row" }} align="center" justify="center" columnGap={6} rowGap={3} pt={[4, 5]} pb={{ base: 16, lg: 5 }}>
        <Text fontSize="sm" opacity={0.7}>
          &copy; {new Date().getFullYear()} {owner}. All rights reserved.
        </Text>
        <Flex gap={4}>
          {contacts.map(({ title, Icon: ContactIcon, linkProps }, index) => (
            <Link
              key={`${index}-${title}`}
              {...linkProps}
              aria-label={title}
              title={title}
              display="inline-flex"
              opacity={0.6}
              transition="opacity 0.2s ease, color 0.2s ease"
              _hover={{ opacity: 1, color: "teal.500", _dark: { color: "teal.300" } }}
            >
              <Icon as={ContactIcon} boxSize="1.1rem" />
            </Link>
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}

export default Footer;
