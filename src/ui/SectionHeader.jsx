import { Box, Heading } from "@chakra-ui/react";
import PropTypes from "prop-types";

// The page's main heading; `as="h2"` for a section further down it
function SectionHeader({ heading, as = "h1", textAlign = "left" }) {
  return (
    <>
      <Box mb={[3, 6]} width="fit-content">
        <Heading
          as={as}
          size="lg"
          textAlign={textAlign}
          pb={[1, 2]}
        >
          {heading}
        </Heading>
        <Box
          height="3px"
          bg="teal.500"
          borderRadius="full"
        />
      </Box>
    </>
  );
}
SectionHeader.propTypes = {
  heading: PropTypes.string.isRequired,
  as: PropTypes.string,
  textAlign: PropTypes.string,
};
export default SectionHeader;
