import { Box, Flex, Skeleton } from "@chakra-ui/react";

// Mirrors components/Footer
const FooterSkeleton = (
  <Box mt={[4, 6]}>
    <Flex direction={{ base: "column", lg: "row" }} align="center" justify="center" columnGap={6} rowGap={3} pt={[4, 5]} pb={{ base: 16, lg: 5 }}>
      <Skeleton height="14px" width="16rem" maxW="80%" />
      <Skeleton height="1.1rem" width="15rem" maxW="80%" />
    </Flex>
  </Box>
);

export default FooterSkeleton;
