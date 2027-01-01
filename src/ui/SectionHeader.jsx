import { Box, Heading } from "@chakra-ui/react";
import PropTypes from "prop-types";

function SectionHeader({ heading, textAlign = "left" }) {
  return (
    <>
      <Box mb={[3, 6]} width="fit-content">
        <Heading
          as="h4"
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
  textAlign: PropTypes.string,
};
export default SectionHeader;
