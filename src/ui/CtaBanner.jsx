import { Box, Flex, Icon, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import PropTypes from "prop-types";
import { fadeInUp } from "../data/fadeInUpTransitionConfig";

// A closing line under a page's cards, with a button (`children`)
export default function CtaBanner({ icon, title, text, children }) {
  return (
    <motion.div initial="hidden" whileInView="visible" variants={fadeInUp} viewport={{ once: true }}>
      <Flex
        mt={[4, 6]}
        p={[4, 6]}
        direction={{ base: "column", md: "row" }}
        align="center"
        justify="space-between"
        gap={4}
        borderRadius="2xl"
        bg="card"
      >
        <Flex align="center" gap={4} direction={{ base: "column", md: "row" }}>
          <Flex boxSize={12} flexShrink={0} align="center" justify="center" borderRadius="xl" color="white" fontSize="2xl" bg="teal.500">
            <Icon as={icon} aria-hidden />
          </Flex>
          <Box sx={{ p: { textAlign: { base: "center", md: "left" } } }}>
            <Text fontWeight="700" fontSize="lg">
              {title}
            </Text>
            <Text fontSize="sm" opacity={0.75}>
              {text}
            </Text>
          </Box>
        </Flex>
        {children}
      </Flex>
    </motion.div>
  );
}

CtaBanner.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  children: PropTypes.node,
};
